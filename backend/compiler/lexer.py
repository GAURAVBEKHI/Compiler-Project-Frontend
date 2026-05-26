"""Lexical Analyzer (Agent 1)

Tokenizes source code into a list of tokens using regex-based scanning.
Supports keywords, identifiers, operators, numbers, floats, strings, booleans.
Records step-by-step matching for visualization.
"""

import re
from .errors import LexicalError

# Token type definitions
TOKEN_SPEC = [
    ("COMMENT",      r"//[^\n]*"),
    ("MCOMMENT",     r"/\*[\s\S]*?\*/"),
    ("FLOAT_LIT",    r"\d+\.\d+"),
    ("NUMBER_LIT",   r"\d+"),
    ("STRING_LIT",   r'"[^"]*"'),
    ("BOOL_LIT",     r"\b(true|false)\b"),
    ("KEYWORD",      r"\b(int|float|string|bool|if|else|while|print|return)\b"),
    ("IDENTIFIER",   r"[a-zA-Z_][a-zA-Z0-9_]*"),
    ("LE",           r"<="),
    ("GE",           r">="),
    ("EQ",           r"=="),
    ("NEQ",          r"!="),
    ("AND",          r"&&"),
    ("OR",           r"\|\|"),
    ("ASSIGN",       r"="),
    ("PLUS",         r"\+"),
    ("MINUS",        r"-"),
    ("MULTIPLY",     r"\*"),
    ("DIVIDE",       r"/"),
    ("LT",           r"<"),
    ("GT",           r">"),
    ("NOT",          r"!"),
    ("LPAREN",       r"\("),
    ("RPAREN",       r"\)"),
    ("LBRACE",       r"\{"),
    ("RBRACE",       r"\}"),
    ("SEMICOLON",    r";"),
    ("COMMA",        r","),
    ("WHITESPACE",   r"[ \t]+"),
    ("NEWLINE",      r"\n"),
    ("MISMATCH",     r"."),
]

# Compile master regex
_master_pattern = "|".join(
    f"(?P<{name}>{pattern})" for name, pattern in TOKEN_SPEC
)
_master_re = re.compile(_master_pattern)


def tokenize(source_code: str) -> dict:
    """
    Tokenize source code and return tokens, errors, and step-by-step trace.

    Returns:
        {
            "tokens": [{"type": ..., "value": ..., "line": ..., "column": ...}],
            "errors": [{"message": ..., "line": ..., "column": ...}],
            "steps": [{"step": ..., "action": ..., "matched": ..., ...}],
        }
    """
    tokens = []
    errors = []
    steps = []
    line_num = 1
    line_start = 0
    step_counter = 0

    for match in _master_re.finditer(source_code):
        kind = match.lastgroup
        value = match.group()
        column = match.start() - line_start + 1

        step_counter += 1

        if kind == "NEWLINE":
            steps.append({
                "step": step_counter,
                "action": "newline",
                "line": line_num,
                "column": column,
            })
            line_num += 1
            line_start = match.end()
            continue

        if kind == "WHITESPACE":
            continue

        if kind in ("COMMENT", "MCOMMENT"):
            steps.append({
                "step": step_counter,
                "action": "skip_comment",
                "value": value[:30] + ("..." if len(value) > 30 else ""),
                "line": line_num,
                "column": column,
            })
            # Count newlines inside multi-line comments
            newlines = value.count("\n")
            if newlines > 0:
                line_num += newlines
                line_start = match.end() - len(value.split("\n")[-1])
            continue

        if kind == "MISMATCH":
            error = LexicalError(
                f"Unexpected character '{value}'", line_num, column
            )
            errors.append(error.to_dict())
            steps.append({
                "step": step_counter,
                "action": "error",
                "value": value,
                "message": f"Unexpected character '{value}'",
                "line": line_num,
                "column": column,
            })
            continue

        # --- Produce a valid token ---

        # Refine token types
        if kind == "BOOL_LIT":
            token_type = "BOOL_LIT"
        elif kind == "KEYWORD":
            token_type = "KEYWORD"
        elif kind == "IDENTIFIER":
            token_type = "IDENTIFIER"
        elif kind == "STRING_LIT":
            token_type = "STRING_LIT"
            value = value[1:-1]  # strip quotes
        elif kind == "FLOAT_LIT":
            token_type = "FLOAT_LIT"
        elif kind == "NUMBER_LIT":
            token_type = "NUMBER_LIT"
        else:
            token_type = kind

        token = {
            "type": token_type,
            "value": value,
            "line": line_num,
            "column": column,
        }
        tokens.append(token)

        steps.append({
            "step": step_counter,
            "action": "match",
            "tokenType": token_type,
            "value": value,
            "line": line_num,
            "column": column,
        })

    # Add EOF token
    tokens.append({
        "type": "EOF",
        "value": "",
        "line": line_num,
        "column": 0,
    })

    return {
        "tokens": tokens,
        "errors": errors,
        "steps": steps,
    }
