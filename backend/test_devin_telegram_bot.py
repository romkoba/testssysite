from devin_telegram_bot import BotCommand, parse_command


def test_parse_analyst_command():
    command = parse_command("/analyst Перевір ризики запуску")

    assert command.mode == "analyst"
    assert "Перевір ризики запуску" in command.prompt
    assert "Telegram Аналітик" in command.title


def test_parse_new_alias_as_coder():
    command = parse_command("/new Додай сторінку профілю")

    assert command.mode == "coder"
    assert "pull request" in command.prompt


def test_parse_status_command():
    command = parse_command("/status devin-abc123")

    assert command == BotCommand(mode="status", title="Status", prompt="devin-abc123")


def test_parse_help_command():
    command = parse_command("/help")

    assert command == BotCommand(mode="help", title="Help", prompt="")


def test_parse_command_with_markdown_wrappers():
    command = parse_command("`/analyst` Перевір ризики запуску")

    assert command.mode == "analyst"
    assert "Перевір ризики запуску" in command.prompt


def test_parse_command_with_unicode_slash():
    command = parse_command("／analyst Перевір ризики запуску")

    assert command.mode == "analyst"


def test_parse_command_with_cyrillic_homoglyphs():
    command = parse_command("/аnаlyst Перевір ризики запуску")

    assert command.mode == "analyst"


def test_parse_ukrainian_alias_command():
    command = parse_command("/аналітик Перевір ризики запуску")

    assert command.mode == "analyst"
