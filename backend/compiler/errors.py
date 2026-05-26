"""Custom compiler error classes for each phase."""


class CompilerError(Exception):
    """Base class for all compiler errors."""

    def __init__(self, message: str, line: int = 0, column: int = 0):
        self.message = message
        self.line = line
        self.column = column
        super().__init__(self.message)

    def to_dict(self) -> dict:
        return {
            "type": self.__class__.__name__,
            "message": self.message,
            "line": self.line,
            "column": self.column,
        }


class LexicalError(CompilerError):
    """Raised when the lexer encounters an unrecognized character or token."""

    def __init__(self, message: str, line: int = 0, column: int = 0):
        super().__init__(f"Lexical Error: {message}", line, column)


class SyntaxError_(CompilerError):
    """Raised when the parser encounters unexpected tokens."""

    def __init__(self, message: str, line: int = 0, column: int = 0):
        super().__init__(f"Syntax Error: {message}", line, column)


class SemanticError(CompilerError):
    """Raised when semantic analysis finds type mismatches, undeclared vars, etc."""

    def __init__(self, message: str, line: int = 0, column: int = 0):
        super().__init__(f"Semantic Error: {message}", line, column)
