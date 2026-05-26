"""Pydantic schemas for API request/response validation."""

from pydantic import BaseModel
from typing import Optional


class CompileRequest(BaseModel):
    """Request body for compilation endpoints."""
    source_code: str
    step_by_step: bool = False


class TokenResponse(BaseModel):
    """Single token."""
    type: str
    value: str
    line: int
    column: int


class ErrorResponse(BaseModel):
    """Single error."""
    type: str
    message: str
    line: int
    column: int


class LexerResult(BaseModel):
    """Lexer output."""
    tokens: list
    errors: list
    steps: list


class ParserResult(BaseModel):
    """Parser output."""
    ast: Optional[dict] = None
    errors: list
    steps: list


class SemanticResult(BaseModel):
    """Semantic analyzer output."""
    symbolTable: list
    errors: list
    steps: list
    typeAnnotations: list


class ICGResult(BaseModel):
    """Intermediate code generator output."""
    instructions: list
    steps: list
    tempCount: int
    labelCount: int


class CompileResult(BaseModel):
    """Full pipeline output."""
    lexer: dict
    parser: dict
    semantic: dict
    icg: dict
    errors: list
    phases: list
    performance: dict


class SampleProgram(BaseModel):
    """A preloaded sample program."""
    id: str
    name: str
    description: str
    code: str
    category: str
