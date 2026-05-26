"""Syntax Analyzer / Parser (Agent 2)

Recursive descent parser that builds an AST from tokens.
Supports variable declarations, assignments, if/else, while, print, expressions.
Records step-by-step parsing trace for visualization.
"""

from .ast_nodes import (
    Program, VarDecl, Assignment, BinaryOp, UnaryOp,
    NumberLiteral, FloatLiteral, StringLiteral, BoolLiteral,
    Identifier, IfStmt, WhileStmt, PrintStmt, Block,
)
from .errors import SyntaxError_


class Parser:
    """Recursive descent parser."""

    TYPES = {"int", "float", "string", "bool"}

    def __init__(self, tokens: list):
        self.tokens = tokens
        self.pos = 0
        self.errors = []
        self.steps = []
        self._step_counter = 0

    # ──────────────── Helpers ────────────────

    def _current(self):
        if self.pos < len(self.tokens):
            return self.tokens[self.pos]
        return {"type": "EOF", "value": "", "line": 0, "column": 0}

    def _peek(self, offset=0):
        idx = self.pos + offset
        if idx < len(self.tokens):
            return self.tokens[idx]
        return {"type": "EOF", "value": "", "line": 0, "column": 0}

    def _advance(self):
        token = self._current()
        self.pos += 1
        return token

    def _expect(self, token_type, value=None):
        current = self._current()
        if current["type"] != token_type:
            err = SyntaxError_(
                f"Expected {token_type} but got '{current['value']}' ({current['type']})",
                current.get("line", 0),
                current.get("column", 0),
            )
            self.errors.append(err.to_dict())
            self._add_step("error", err.message)
            return None
        if value is not None and current["value"] != value:
            err = SyntaxError_(
                f"Expected '{value}' but got '{current['value']}'",
                current.get("line", 0),
                current.get("column", 0),
            )
            self.errors.append(err.to_dict())
            self._add_step("error", err.message)
            return None
        return self._advance()

    def _match(self, token_type, value=None):
        current = self._current()
        if current["type"] == token_type:
            if value is None or current["value"] == value:
                return self._advance()
        return None

    def _add_step(self, action, description, node_type=""):
        self._step_counter += 1
        current = self._current()
        self.steps.append({
            "step": self._step_counter,
            "action": action,
            "description": description,
            "nodeType": node_type,
            "currentToken": {
                "type": current["type"],
                "value": current["value"],
            },
            "position": self.pos,
        })

    # ──────────────── Grammar Rules ────────────────

    def parse(self) -> dict:
        """Parse the token stream and return AST, errors, and steps."""
        self._add_step("start", "Begin parsing program")
        ast = self._parse_program()
        return {
            "ast": ast.to_dict() if ast else None,
            "errors": self.errors,
            "steps": self.steps,
        }

    def _parse_program(self):
        """program → statement*"""
        statements = []
        while self._current()["type"] != "EOF":
            stmt = self._parse_statement()
            if stmt:
                statements.append(stmt)
            else:
                # Skip the bad token to avoid infinite loop
                self._advance()
        self._add_step("complete", "Finished parsing program", "Program")
        return Program(statements)

    def _parse_statement(self):
        """statement → varDecl | assignment | ifStmt | whileStmt | printStmt | block"""
        current = self._current()

        # Variable declaration: type name = expr;
        if current["type"] == "KEYWORD" and current["value"] in self.TYPES:
            return self._parse_var_decl()

        # If statement
        if current["type"] == "KEYWORD" and current["value"] == "if":
            return self._parse_if_stmt()

        # While statement
        if current["type"] == "KEYWORD" and current["value"] == "while":
            return self._parse_while_stmt()

        # Print statement
        if current["type"] == "KEYWORD" and current["value"] == "print":
            return self._parse_print_stmt()

        # Block
        if current["type"] == "LBRACE":
            return self._parse_block()

        # Assignment: identifier = expr;
        if current["type"] == "IDENTIFIER" and self._peek(1)["type"] == "ASSIGN":
            return self._parse_assignment()

        # Unknown statement
        err = SyntaxError_(
            f"Unexpected token '{current['value']}'",
            current.get("line", 0),
            current.get("column", 0),
        )
        self.errors.append(err.to_dict())
        self._add_step("error", f"Unexpected token '{current['value']}'")
        return None

    def _parse_var_decl(self):
        """varDecl → type IDENTIFIER '=' expression ';'"""
        self._add_step("enter", "Parsing variable declaration", "VarDecl")
        type_token = self._advance()  # consume type keyword
        var_type = type_token["value"]
        line = type_token.get("line", 0)

        name_token = self._expect("IDENTIFIER")
        if not name_token:
            return None
        name = name_token["value"]

        if not self._expect("ASSIGN"):
            return None

        value = self._parse_expression()
        if not value:
            return None

        if not self._expect("SEMICOLON"):
            return None

        self._add_step("exit", f"Completed VarDecl: {var_type} {name}", "VarDecl")
        return VarDecl(var_type, name, value, line)

    def _parse_assignment(self):
        """assignment → IDENTIFIER '=' expression ';'"""
        self._add_step("enter", "Parsing assignment", "Assignment")
        name_token = self._advance()
        name = name_token["value"]
        line = name_token.get("line", 0)

        self._advance()  # consume '='

        value = self._parse_expression()
        if not value:
            return None

        if not self._expect("SEMICOLON"):
            return None

        self._add_step("exit", f"Completed Assignment: {name}", "Assignment")
        return Assignment(name, value, line)

    def _parse_if_stmt(self):
        """ifStmt → 'if' '(' expression ')' block ('else' block)?"""
        self._add_step("enter", "Parsing if statement", "IfStmt")
        token = self._advance()  # consume 'if'
        line = token.get("line", 0)

        if not self._expect("LPAREN"):
            return None
        condition = self._parse_expression()
        if not self._expect("RPAREN"):
            return None

        then_block = self._parse_block()
        if not then_block:
            return None

        else_block = None
        if self._current()["type"] == "KEYWORD" and self._current()["value"] == "else":
            self._advance()  # consume 'else'
            else_block = self._parse_block()

        self._add_step("exit", "Completed if statement", "IfStmt")
        then_stmts = then_block.statements if then_block else []
        else_stmts = else_block.statements if else_block else []
        return IfStmt(condition, then_stmts, else_stmts, line)

    def _parse_while_stmt(self):
        """whileStmt → 'while' '(' expression ')' block"""
        self._add_step("enter", "Parsing while loop", "WhileStmt")
        token = self._advance()  # consume 'while'
        line = token.get("line", 0)

        if not self._expect("LPAREN"):
            return None
        condition = self._parse_expression()
        if not self._expect("RPAREN"):
            return None

        body = self._parse_block()
        if not body:
            return None

        self._add_step("exit", "Completed while loop", "WhileStmt")
        return WhileStmt(condition, body.statements, line)

    def _parse_print_stmt(self):
        """printStmt → 'print' '(' expression ')' ';'"""
        self._add_step("enter", "Parsing print statement", "PrintStmt")
        token = self._advance()  # consume 'print'
        line = token.get("line", 0)

        if not self._expect("LPAREN"):
            return None
        expr = self._parse_expression()
        if not self._expect("RPAREN"):
            return None
        if not self._expect("SEMICOLON"):
            return None

        self._add_step("exit", "Completed print statement", "PrintStmt")
        return PrintStmt(expr, line)

    def _parse_block(self):
        """block → '{' statement* '}'"""
        self._add_step("enter", "Parsing block", "Block")
        lbrace = self._expect("LBRACE")
        if not lbrace:
            return None
        line = lbrace.get("line", 0)

        statements = []
        while self._current()["type"] != "RBRACE" and self._current()["type"] != "EOF":
            stmt = self._parse_statement()
            if stmt:
                statements.append(stmt)
            else:
                self._advance()

        if not self._expect("RBRACE"):
            return None

        self._add_step("exit", "Completed block", "Block")
        return Block(statements, line)

    # ──────────────── Expressions ────────────────

    def _parse_expression(self):
        """expression → or_expr"""
        return self._parse_or()

    def _parse_or(self):
        """or → and (('||') and)*"""
        left = self._parse_and()
        while self._current()["type"] == "OR":
            op = self._advance()["value"]
            right = self._parse_and()
            line = op if isinstance(op, int) else 0
            left = BinaryOp(left, "||", right, line)
        return left

    def _parse_and(self):
        """and → comparison (('&&') comparison)*"""
        left = self._parse_comparison()
        while self._current()["type"] == "AND":
            self._advance()
            right = self._parse_comparison()
            left = BinaryOp(left, "&&", right)
        return left

    def _parse_comparison(self):
        """comparison → addition (('==' | '!=' | '<' | '>' | '<=' | '>=') addition)*"""
        self._add_step("enter", "Parsing comparison expression", "BinaryOp")
        left = self._parse_addition()

        comp_ops = {"EQ", "NEQ", "LT", "GT", "LE", "GE"}
        while self._current()["type"] in comp_ops:
            op_token = self._advance()
            op = op_token["value"]
            right = self._parse_addition()
            left = BinaryOp(left, op, right, op_token.get("line", 0))

        return left

    def _parse_addition(self):
        """addition → multiplication (('+' | '-') multiplication)*"""
        left = self._parse_multiplication()

        while self._current()["type"] in ("PLUS", "MINUS"):
            op_token = self._advance()
            op = op_token["value"]
            right = self._parse_multiplication()
            self._add_step("reduce", f"Binary op: {op}", "BinaryOp")
            left = BinaryOp(left, op, right, op_token.get("line", 0))

        return left

    def _parse_multiplication(self):
        """multiplication → unary (('*' | '/') unary)*"""
        left = self._parse_unary()

        while self._current()["type"] in ("MULTIPLY", "DIVIDE"):
            op_token = self._advance()
            op = op_token["value"]
            right = self._parse_unary()
            self._add_step("reduce", f"Binary op: {op}", "BinaryOp")
            left = BinaryOp(left, op, right, op_token.get("line", 0))

        return left

    def _parse_unary(self):
        """unary → ('!' | '-') unary | primary"""
        current = self._current()
        if current["type"] in ("NOT", "MINUS"):
            op = self._advance()["value"]
            operand = self._parse_unary()
            return UnaryOp(op, operand, current.get("line", 0))
        return self._parse_primary()

    def _parse_primary(self):
        """primary → NUMBER | FLOAT | STRING | BOOL | IDENTIFIER | '(' expr ')'"""
        current = self._current()

        if current["type"] == "NUMBER_LIT":
            token = self._advance()
            self._add_step("shift", f"Number: {token['value']}", "NumberLiteral")
            return NumberLiteral(int(token["value"]), token.get("line", 0))

        if current["type"] == "FLOAT_LIT":
            token = self._advance()
            self._add_step("shift", f"Float: {token['value']}", "FloatLiteral")
            return FloatLiteral(float(token["value"]), token.get("line", 0))

        if current["type"] == "STRING_LIT":
            token = self._advance()
            self._add_step("shift", f"String: \"{token['value']}\"", "StringLiteral")
            return StringLiteral(token["value"], token.get("line", 0))

        if current["type"] == "BOOL_LIT":
            token = self._advance()
            self._add_step("shift", f"Bool: {token['value']}", "BoolLiteral")
            return BoolLiteral(token["value"] == "true", token.get("line", 0))

        if current["type"] == "IDENTIFIER":
            token = self._advance()
            self._add_step("shift", f"Identifier: {token['value']}", "Identifier")
            return Identifier(token["value"], token.get("line", 0))

        if current["type"] == "LPAREN":
            self._advance()
            expr = self._parse_expression()
            self._expect("RPAREN")
            return expr

        err = SyntaxError_(
            f"Unexpected token '{current['value']}' in expression",
            current.get("line", 0),
            current.get("column", 0),
        )
        self.errors.append(err.to_dict())
        self._add_step("error", f"Unexpected token in expression: '{current['value']}'")
        self._advance()
        return NumberLiteral(0, current.get("line", 0))  # error recovery


def parse_tokens(tokens: list) -> dict:
    """Convenience function to parse a token list."""
    parser = Parser(tokens)
    return parser.parse()
