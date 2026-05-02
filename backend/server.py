from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import httpx
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# LLM Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ============== PYDANTIC MODELS ==============

class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    role: str = "learner"  # learner or instructor
    xp: int = 0
    level: int = 1
    streak: int = 0
    badges: List[str] = []
    enrolled_courses: List[str] = []
    created_at: datetime
    last_active: Optional[datetime] = None

class SessionCreate(BaseModel):
    session_id: str

class CourseCreate(BaseModel):
    title: str
    description: str
    category: str
    difficulty: str  # beginner, intermediate, advanced
    thumbnail: Optional[str] = None
    lessons: List[dict] = []

class Course(BaseModel):
    course_id: str
    instructor_id: str
    instructor_name: str
    title: str
    description: str
    category: str
    difficulty: str
    thumbnail: Optional[str] = None
    lessons: List[dict] = []
    enrolled_count: int = 0
    rating: float = 0.0
    created_at: datetime

class LessonProgress(BaseModel):
    course_id: str
    lesson_id: str
    completed: bool = False

class QuizSubmission(BaseModel):
    course_id: str
    quiz_id: str
    answers: List[dict]

class LearningPathRequest(BaseModel):
    topic: str
    current_level: str = "beginner"
    goals: Optional[str] = None

class DiscussionCreate(BaseModel):
    course_id: str
    title: str
    content: str

class CommentCreate(BaseModel):
    discussion_id: str
    content: str

class EnrollRequest(BaseModel):
    course_id: str

# ============== AUTH HELPERS ==============

async def get_current_user(request: Request) -> dict:
    """Get current user from session token cookie or Authorization header"""
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.split(" ")[1]
    
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    session = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    expires_at = session.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    user = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user

# ============== AUTH ROUTES ==============

@api_router.post("/auth/session")
async def exchange_session(data: SessionCreate, response: Response):
    """Exchange session_id from Google OAuth for session_token"""
    try:
        async with httpx.AsyncClient() as client_http:
            resp = await client_http.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": data.session_id}
            )
            if resp.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid session_id")
            
            user_data = resp.json()
    except Exception as e:
        logger.error(f"Auth error: {e}")
        raise HTTPException(status_code=401, detail="Authentication failed")
    
    email = user_data.get("email")
    name = user_data.get("name")
    picture = user_data.get("picture")
    session_token = user_data.get("session_token")
    
    # Check if user exists
    existing_user = await db.users.find_one({"email": email}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
        # Update last active
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"last_active": datetime.now(timezone.utc).isoformat(), "name": name, "picture": picture}}
        )
    else:
        # Create new user
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        new_user = {
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "role": "learner",
            "xp": 0,
            "level": 1,
            "streak": 0,
            "badges": ["newcomer"],
            "enrolled_courses": [],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "last_active": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(new_user)
    
    # Store session
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at.isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60
    )
    
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return user

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out"}

@api_router.post("/auth/become-instructor")
async def become_instructor(user: dict = Depends(get_current_user)):
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$set": {"role": "instructor"}}
    )
    return {"message": "You are now an instructor"}

# ============== USER ROUTES ==============

@api_router.get("/users/leaderboard")
async def get_leaderboard():
    users = await db.users.find({}, {"_id": 0, "user_id": 1, "name": 1, "picture": 1, "xp": 1, "level": 1, "badges": 1}).sort("xp", -1).limit(20).to_list(20)
    return users

@api_router.get("/users/profile/{user_id}")
async def get_user_profile(user_id: str):
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@api_router.post("/users/update-streak")
async def update_streak(user: dict = Depends(get_current_user)):
    last_active = user.get("last_active")
    now = datetime.now(timezone.utc)
    
    if last_active:
        if isinstance(last_active, str):
            last_active = datetime.fromisoformat(last_active)
        if last_active.tzinfo is None:
            last_active = last_active.replace(tzinfo=timezone.utc)
        
        diff = (now - last_active).days
        if diff == 1:
            new_streak = user.get("streak", 0) + 1
        elif diff == 0:
            new_streak = user.get("streak", 0)
        else:
            new_streak = 1
    else:
        new_streak = 1
    
    xp_bonus = 10 if new_streak > 0 else 0
    new_xp = user.get("xp", 0) + xp_bonus
    new_level = 1 + (new_xp // 100)
    
    badges = user.get("badges", [])
    if new_streak >= 7 and "week_warrior" not in badges:
        badges.append("week_warrior")
    if new_streak >= 30 and "month_master" not in badges:
        badges.append("month_master")
    
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$set": {
            "streak": new_streak,
            "xp": new_xp,
            "level": new_level,
            "badges": badges,
            "last_active": now.isoformat()
        }}
    )
    return {"streak": new_streak, "xp": new_xp, "level": new_level, "badges": badges}

# ============== COURSE ROUTES ==============

@api_router.get("/courses")
async def get_courses(category: Optional[str] = None, difficulty: Optional[str] = None):
    query = {}
    if category:
        query["category"] = category
    if difficulty:
        query["difficulty"] = difficulty
    courses = await db.courses.find(query, {"_id": 0}).to_list(100)
    return courses

@api_router.get("/courses/{course_id}")
async def get_course(course_id: str):
    course = await db.courses.find_one({"course_id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return course

@api_router.post("/courses")
async def create_course(data: CourseCreate, user: dict = Depends(get_current_user)):
    if user.get("role") != "instructor":
        raise HTTPException(status_code=403, detail="Only instructors can create courses")
    
    course_id = f"course_{uuid.uuid4().hex[:12]}"
    course = {
        "course_id": course_id,
        "instructor_id": user["user_id"],
        "instructor_name": user["name"],
        "title": data.title,
        "description": data.description,
        "category": data.category,
        "difficulty": data.difficulty,
        "thumbnail": data.thumbnail,
        "lessons": data.lessons,
        "enrolled_count": 0,
        "rating": 0.0,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.courses.insert_one(course)
    return {"course_id": course_id, **course}

@api_router.put("/courses/{course_id}")
async def update_course(course_id: str, data: CourseCreate, user: dict = Depends(get_current_user)):
    course = await db.courses.find_one({"course_id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    if course["instructor_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Not your course")
    
    await db.courses.update_one(
        {"course_id": course_id},
        {"$set": data.model_dump()}
    )
    return {"message": "Course updated"}

@api_router.post("/courses/enroll")
async def enroll_course(data: EnrollRequest, user: dict = Depends(get_current_user)):
    course = await db.courses.find_one({"course_id": data.course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    enrolled = user.get("enrolled_courses", [])
    if data.course_id in enrolled:
        return {"message": "Already enrolled"}
    
    enrolled.append(data.course_id)
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$set": {"enrolled_courses": enrolled}}
    )
    await db.courses.update_one(
        {"course_id": data.course_id},
        {"$inc": {"enrolled_count": 1}}
    )
    
    # Initialize progress
    await db.progress.insert_one({
        "user_id": user["user_id"],
        "course_id": data.course_id,
        "completed_lessons": [],
        "quiz_scores": {},
        "started_at": datetime.now(timezone.utc).isoformat(),
        "last_accessed": datetime.now(timezone.utc).isoformat()
    })
    
    return {"message": "Enrolled successfully"}

@api_router.get("/courses/enrolled/me")
async def get_enrolled_courses(user: dict = Depends(get_current_user)):
    enrolled_ids = user.get("enrolled_courses", [])
    if not enrolled_ids:
        return []
    courses = await db.courses.find({"course_id": {"$in": enrolled_ids}}, {"_id": 0}).to_list(100)
    
    # Add progress info
    for course in courses:
        progress = await db.progress.find_one(
            {"user_id": user["user_id"], "course_id": course["course_id"]},
            {"_id": 0}
        )
        if progress:
            total_lessons = len(course.get("lessons", []))
            completed = len(progress.get("completed_lessons", []))
            course["progress_percent"] = (completed / total_lessons * 100) if total_lessons > 0 else 0
    
    return courses

@api_router.get("/courses/instructor/me")
async def get_instructor_courses(user: dict = Depends(get_current_user)):
    if user.get("role") != "instructor":
        raise HTTPException(status_code=403, detail="Not an instructor")
    courses = await db.courses.find({"instructor_id": user["user_id"]}, {"_id": 0}).to_list(100)
    return courses

# ============== PROGRESS ROUTES ==============

@api_router.post("/progress/lesson")
async def complete_lesson(data: LessonProgress, user: dict = Depends(get_current_user)):
    progress = await db.progress.find_one(
        {"user_id": user["user_id"], "course_id": data.course_id},
        {"_id": 0}
    )
    if not progress:
        raise HTTPException(status_code=404, detail="Not enrolled")
    
    completed = progress.get("completed_lessons", [])
    xp_earned = 0
    
    if data.lesson_id not in completed and data.completed:
        completed.append(data.lesson_id)
        xp_earned = 20
        
        # Update user XP
        new_xp = user.get("xp", 0) + xp_earned
        new_level = 1 + (new_xp // 100)
        await db.users.update_one(
            {"user_id": user["user_id"]},
            {"$set": {"xp": new_xp, "level": new_level}}
        )
    
    await db.progress.update_one(
        {"user_id": user["user_id"], "course_id": data.course_id},
        {"$set": {"completed_lessons": completed, "last_accessed": datetime.now(timezone.utc).isoformat()}}
    )
    
    return {"completed_lessons": completed, "xp_earned": xp_earned}

@api_router.get("/progress/{course_id}")
async def get_progress(course_id: str, user: dict = Depends(get_current_user)):
    progress = await db.progress.find_one(
        {"user_id": user["user_id"], "course_id": course_id},
        {"_id": 0}
    )
    if not progress:
        raise HTTPException(status_code=404, detail="Not enrolled")
    return progress

# ============== QUIZ ROUTES ==============

@api_router.post("/quiz/submit")
async def submit_quiz(data: QuizSubmission, user: dict = Depends(get_current_user)):
    course = await db.courses.find_one({"course_id": data.course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Find the quiz in lessons
    quiz = None
    for lesson in course.get("lessons", []):
        if lesson.get("id") == data.quiz_id and lesson.get("type") == "quiz":
            quiz = lesson
            break
    
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    
    # Grade the quiz
    questions = quiz.get("questions", [])
    correct = 0
    for i, answer in enumerate(data.answers):
        if i < len(questions):
            if answer.get("selected") == questions[i].get("correct"):
                correct += 1
    
    score = (correct / len(questions) * 100) if questions else 0
    xp_earned = int(score / 10) * 5
    
    # Update progress
    progress = await db.progress.find_one(
        {"user_id": user["user_id"], "course_id": data.course_id}
    )
    if progress:
        quiz_scores = progress.get("quiz_scores", {})
        quiz_scores[data.quiz_id] = score
        await db.progress.update_one(
            {"user_id": user["user_id"], "course_id": data.course_id},
            {"$set": {"quiz_scores": quiz_scores}}
        )
    
    # Update XP
    new_xp = user.get("xp", 0) + xp_earned
    new_level = 1 + (new_xp // 100)
    badges = user.get("badges", [])
    if score == 100 and "perfect_score" not in badges:
        badges.append("perfect_score")
    
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$set": {"xp": new_xp, "level": new_level, "badges": badges}}
    )
    
    return {"score": score, "correct": correct, "total": len(questions), "xp_earned": xp_earned}

# ============== AI LEARNING PATH ==============

@api_router.post("/ai/learning-path")
async def generate_learning_path(data: LearningPathRequest, user: dict = Depends(get_current_user)):
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=500, detail="LLM not configured")
    
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"learning_path_{user['user_id']}_{uuid.uuid4().hex[:8]}",
            system_message="""You are an expert educational curriculum designer. Generate personalized learning paths.
            Always respond with valid JSON in this format:
            {
                "title": "Learning Path Title",
                "description": "Brief description",
                "estimated_duration": "X weeks",
                "modules": [
                    {
                        "order": 1,
                        "title": "Module Title",
                        "description": "What you'll learn",
                        "topics": ["topic1", "topic2"],
                        "resources": ["resource type"],
                        "duration": "X hours"
                    }
                ],
                "prerequisites": ["any prerequisites"],
                "outcomes": ["what you'll achieve"]
            }"""
        ).with_model("openai", "gpt-5.2")
        
        prompt = f"""Create a comprehensive learning path for someone who wants to learn "{data.topic}" from scratch.
        Their current level: {data.current_level}
        Their goals: {data.goals or 'Become proficient in this topic'}
        
        Create 5-8 modules with progressive difficulty. Include practical projects and assessments."""
        
        response = await chat.send_message(UserMessage(text=prompt))
        
        # Try to parse JSON from response
        try:
            # Find JSON in response
            json_start = response.find('{')
            json_end = response.rfind('}') + 1
            if json_start != -1 and json_end > json_start:
                learning_path = json.loads(response[json_start:json_end])
            else:
                learning_path = {"raw_response": response}
        except json.JSONDecodeError:
            learning_path = {"raw_response": response}
        
        # Save to user's learning paths
        path_id = f"path_{uuid.uuid4().hex[:12]}"
        await db.learning_paths.insert_one({
            "path_id": path_id,
            "user_id": user["user_id"],
            "topic": data.topic,
            "path_data": learning_path,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        
        return {"path_id": path_id, **learning_path}
        
    except Exception as e:
        logger.error(f"AI error: {e}")
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")

@api_router.get("/ai/learning-paths")
async def get_my_learning_paths(user: dict = Depends(get_current_user)):
    paths = await db.learning_paths.find({"user_id": user["user_id"]}, {"_id": 0}).to_list(50)
    return paths

# ============== DISCUSSION ROUTES ==============

@api_router.get("/discussions/{course_id}")
async def get_discussions(course_id: str):
    discussions = await db.discussions.find({"course_id": course_id}, {"_id": 0}).sort("created_at", -1).to_list(50)
    return discussions

@api_router.post("/discussions")
async def create_discussion(data: DiscussionCreate, user: dict = Depends(get_current_user)):
    discussion_id = f"disc_{uuid.uuid4().hex[:12]}"
    discussion = {
        "discussion_id": discussion_id,
        "course_id": data.course_id,
        "author_id": user["user_id"],
        "author_name": user["name"],
        "author_picture": user.get("picture"),
        "title": data.title,
        "content": data.content,
        "comments_count": 0,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.discussions.insert_one(discussion)
    return discussion

@api_router.get("/discussions/detail/{discussion_id}")
async def get_discussion_detail(discussion_id: str):
    discussion = await db.discussions.find_one({"discussion_id": discussion_id}, {"_id": 0})
    if not discussion:
        raise HTTPException(status_code=404, detail="Discussion not found")
    
    comments = await db.comments.find({"discussion_id": discussion_id}, {"_id": 0}).sort("created_at", 1).to_list(100)
    discussion["comments"] = comments
    return discussion

@api_router.post("/comments")
async def create_comment(data: CommentCreate, user: dict = Depends(get_current_user)):
    comment_id = f"comment_{uuid.uuid4().hex[:12]}"
    comment = {
        "comment_id": comment_id,
        "discussion_id": data.discussion_id,
        "author_id": user["user_id"],
        "author_name": user["name"],
        "author_picture": user.get("picture"),
        "content": data.content,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.comments.insert_one(comment)
    
    await db.discussions.update_one(
        {"discussion_id": data.discussion_id},
        {"$inc": {"comments_count": 1}}
    )
    
    return comment

# ============== CERTIFICATE ROUTES ==============

@api_router.get("/certificate/{course_id}")
async def get_certificate(course_id: str, user: dict = Depends(get_current_user)):
    course = await db.courses.find_one({"course_id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    progress = await db.progress.find_one(
        {"user_id": user["user_id"], "course_id": course_id},
        {"_id": 0}
    )
    if not progress:
        raise HTTPException(status_code=404, detail="Not enrolled")
    
    total_lessons = len(course.get("lessons", []))
    completed_lessons = len(progress.get("completed_lessons", []))
    
    if total_lessons == 0 or completed_lessons < total_lessons:
        raise HTTPException(status_code=400, detail="Course not completed")
    
    # Check if certificate already exists
    existing_cert = await db.certificates.find_one(
        {"user_id": user["user_id"], "course_id": course_id},
        {"_id": 0}
    )
    if existing_cert:
        return existing_cert
    
    # Generate certificate
    cert_id = f"cert_{uuid.uuid4().hex[:12]}"
    certificate = {
        "certificate_id": cert_id,
        "user_id": user["user_id"],
        "user_name": user["name"],
        "course_id": course_id,
        "course_title": course["title"],
        "instructor_name": course["instructor_name"],
        "issued_at": datetime.now(timezone.utc).isoformat()
    }
    await db.certificates.insert_one(certificate)
    
    # Award badge
    badges = user.get("badges", [])
    if "first_certificate" not in badges:
        badges.append("first_certificate")
        await db.users.update_one(
            {"user_id": user["user_id"]},
            {"$set": {"badges": badges}}
        )
    
    return certificate

@api_router.get("/certificates/me")
async def get_my_certificates(user: dict = Depends(get_current_user)):
    certs = await db.certificates.find({"user_id": user["user_id"]}, {"_id": 0}).to_list(100)
    return certs

# ============== SEED DATA ==============

@api_router.post("/seed")
async def seed_data():
    """Seed sample courses for demo"""
    sample_courses = [
        {
            "course_id": "course_python101",
            "instructor_id": "system",
            "instructor_name": "LearnZero Team",
            "title": "Python from Zero to Hero",
            "description": "Master Python programming from absolute basics to advanced concepts. Build real projects and become job-ready.",
            "category": "Programming",
            "difficulty": "beginner",
            "thumbnail": "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400",
            "lessons": [
                {"id": "l1", "type": "video", "title": "Introduction to Python", "duration": "15 min", "content": "Welcome to Python! In this lesson, we'll set up your environment and write your first program."},
                {"id": "l2", "type": "text", "title": "Variables and Data Types", "duration": "20 min", "content": "Learn about integers, strings, floats, and booleans in Python."},
                {"id": "l3", "type": "quiz", "title": "Quiz: Python Basics", "questions": [
                    {"q": "What function prints output in Python?", "options": ["echo()", "print()", "console.log()", "write()"], "correct": 1},
                    {"q": "Which is a valid variable name?", "options": ["2var", "my-var", "my_var", "my var"], "correct": 2}
                ]},
                {"id": "l4", "type": "video", "title": "Control Flow", "duration": "25 min", "content": "If statements, loops, and logical operators."},
                {"id": "l5", "type": "text", "title": "Functions", "duration": "30 min", "content": "Create reusable code with functions."}
            ],
            "enrolled_count": 1250,
            "rating": 4.8,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "course_id": "course_webdev101",
            "instructor_id": "system",
            "instructor_name": "LearnZero Team",
            "title": "Web Development Fundamentals",
            "description": "Build beautiful, responsive websites from scratch using HTML, CSS, and JavaScript.",
            "category": "Web Development",
            "difficulty": "beginner",
            "thumbnail": "https://images.unsplash.com/photo-1547658719-da2b51169166?w=400",
            "lessons": [
                {"id": "l1", "type": "video", "title": "HTML Basics", "duration": "20 min", "content": "Structure your content with HTML."},
                {"id": "l2", "type": "text", "title": "CSS Styling", "duration": "25 min", "content": "Make it beautiful with CSS."},
                {"id": "l3", "type": "video", "title": "JavaScript Intro", "duration": "30 min", "content": "Add interactivity with JavaScript."},
                {"id": "l4", "type": "quiz", "title": "Web Basics Quiz", "questions": [
                    {"q": "What does HTML stand for?", "options": ["Hyper Text Markup Language", "High Tech Modern Language", "Hyper Transfer Method Language", "Home Tool Markup Language"], "correct": 0},
                    {"q": "Which property changes text color in CSS?", "options": ["text-color", "font-color", "color", "text-style"], "correct": 2}
                ]}
            ],
            "enrolled_count": 980,
            "rating": 4.7,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "course_id": "course_datascience",
            "instructor_id": "system",
            "instructor_name": "LearnZero Team",
            "title": "Data Science Essentials",
            "description": "Learn data analysis, visualization, and machine learning basics with Python.",
            "category": "Data Science",
            "difficulty": "intermediate",
            "thumbnail": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400",
            "lessons": [
                {"id": "l1", "type": "video", "title": "NumPy Fundamentals", "duration": "30 min", "content": "Work with arrays and matrices."},
                {"id": "l2", "type": "text", "title": "Pandas DataFrames", "duration": "35 min", "content": "Manipulate and analyze data."},
                {"id": "l3", "type": "video", "title": "Data Visualization", "duration": "40 min", "content": "Create stunning charts with Matplotlib."}
            ],
            "enrolled_count": 650,
            "rating": 4.9,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "course_id": "course_design",
            "instructor_id": "system",
            "instructor_name": "LearnZero Team",
            "title": "UI/UX Design Principles",
            "description": "Master the art of creating user-friendly and beautiful digital experiences.",
            "category": "Design",
            "difficulty": "beginner",
            "thumbnail": "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400",
            "lessons": [
                {"id": "l1", "type": "video", "title": "Design Thinking", "duration": "25 min", "content": "User-centered design approach."},
                {"id": "l2", "type": "text", "title": "Color Theory", "duration": "20 min", "content": "Use colors effectively."},
                {"id": "l3", "type": "video", "title": "Typography", "duration": "22 min", "content": "Choose and pair fonts."}
            ],
            "enrolled_count": 420,
            "rating": 4.6,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    for course in sample_courses:
        existing = await db.courses.find_one({"course_id": course["course_id"]})
        if not existing:
            await db.courses.insert_one(course)
    
    return {"message": "Seed data created", "courses": len(sample_courses)}

# ============== MAIN APP ==============

@api_router.get("/")
async def root():
    return {"message": "LearnZero API", "version": "1.0.0"}

app.include_router(api_router)

# CORS: when credentials are sent, browsers reject `*` origins, so we read an
# explicit allowlist from CORS_ORIGINS (comma-separated) and fall back to a
# wildcard regex only when explicitly enabled via CORS_ALLOW_ALL=true (dev only).
_cors_origins_env = os.environ.get("CORS_ORIGINS", "")
allowed_origins = [o.strip() for o in _cors_origins_env.split(",") if o.strip()]
allow_all = os.environ.get("CORS_ALLOW_ALL", "false").lower() == "true"

cors_kwargs = {
    "allow_credentials": True,
    "allow_methods": ["*"],
    "allow_headers": ["*"],
}
if allow_all:
    # Permissive dev-mode: any origin is reflected, credentials allowed.
    cors_kwargs["allow_origin_regex"] = ".*"
else:
    cors_kwargs["allow_origins"] = allowed_origins or ["http://localhost:3000"]

app.add_middleware(CORSMiddleware, **cors_kwargs)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
