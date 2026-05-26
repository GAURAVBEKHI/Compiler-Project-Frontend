"""AST node definitions for the compiler.

Every node can serialize to a dict/JSON for frontend visualization.
"""


class ASTNode:
    """Base AST node."""

    def to_dict(self) -> dict:
        raise NotImplementedError

    def __repr__(self):
        return str(self.to_dict())


class Program(ASTNode):
    """Root node containing a list of statements."""

    def __init__(self, statements: list):
        self.statements = statements

    def to_dict(self):
        return {
            "type": "Program",
            "children": [s.to_dict() for s in self.statements],
        }


class VarDecl(ASTNode):
    """Variable declaration: type name = expr;"""

    def __init__(self, var_type: str, name: str, value: ASTNode, line: int = 0):
        self.var_type = var_type
        self.name = name
        self.value = value
        self.line = line

    def to_dict(self):
        return {
            "type": "VarDecl",
            "varType": self.var_type,
            "name": self.name,
            "value": self.value.to_dict() if self.value else None,
            "line": self.line,
        }


class Assignment(ASTNode):
    """Assignment: name = expr;"""

    def __init__(self, name: str, value: ASTNode, line: int = 0):
        self.name = name
        self.value = value
        self.line = line

    def to_dict(self):
        return {
            "type": "Assignment",
            "name": self.name,
            "value": self.value.to_dict(),
            "line": self.line,
        }


class BinaryOp(ASTNode):
    """Binary operation: left op right."""

    def __init__(self, left: ASTNode, op: str, right: ASTNode, line: int = 0):
        self.left = left
        self.op = op
        self.right = right
        self.line = line

    def to_dict(self):
        return {
            "type": "BinaryOp",
            "operator": self.op,
            "left": self.left.to_dict(),
            "right": self.right.to_dict(),
            "line": self.line,
        }


class UnaryOp(ASTNode):
    """Unary operation: op expr."""

    def __init__(self, op: str, operand: ASTNode, line: int = 0):
        self.op = op
        self.operand = operand
        self.line = line

    def to_dict(self):
        return {
            "type": "UnaryOp",
            "operator": self.op,
            "operand": self.operand.to_dict(),
            "line": self.line,
        }


class NumberLiteral(ASTNode):
    """Integer literal."""

    def __init__(self, value: int, line: int = 0):
        self.value = value
        self.line = line

    def to_dict(self):
        return {"type": "NumberLiteral", "value": self.value, "line": self.line}


class FloatLiteral(ASTNode):
    """Float literal."""

    def __init__(self, value: float, line: int = 0):
        self.value = value
        self.line = line

    def to_dict(self):
        return {"type": "FloatLiteral", "value": self.value, "line": self.line}


class StringLiteral(ASTNode):
    """String literal."""

    def __init__(self, value: str, line: int = 0):
        self.value = value
        self.line = line

    def to_dict(self):
        return {"type": "StringLiteral", "value": self.value, "line": self.line}


class BoolLiteral(ASTNode):
    """Boolean literal."""

    def __init__(self, value: bool, line: int = 0):
        self.value = value
        self.line = line

    def to_dict(self):
        return {"type": "BoolLiteral", "value": self.value, "line": self.line}


class Identifier(ASTNode):
    """Variable reference."""

    def __init__(self, name: str, line: int = 0):
        self.name = name
        self.line = line

    def to_dict(self):
        return {"type": "Identifier", "name": self.name, "line": self.line}


class IfStmt(ASTNode):
    """If-else statement."""

    def __init__(
        self,
        condition: ASTNode,
        then_block: list,
        else_block: list = None,
        line: int = 0,
    ):
        self.condition = condition
        self.then_block = then_block
        self.else_block = else_block or []
        self.line = line

    def to_dict(self):
        result = {
            "type": "IfStmt",
            "condition": self.condition.to_dict(),
            "thenBlock": [s.to_dict() for s in self.then_block],
            "line": self.line,
        }
        if self.else_block:
            result["elseBlock"] = [s.to_dict() for s in self.else_block]
        return result


class WhileStmt(ASTNode):
    """While loop."""

    def __init__(self, condition: ASTNode, body: list, line: int = 0):
        self.condition = condition
        self.body = body
        self.line = line

    def to_dict(self):
        return {
            "type": "WhileStmt",
            "condition": self.condition.to_dict(),
            "body": [s.to_dict() for s in self.body],
            "line": self.line,
        }


class PrintStmt(ASTNode):
    """Print statement."""

    def __init__(self, expression: ASTNode, line: int = 0):
        self.expression = expression
        self.line = line

    def to_dict(self):
        return {
            "type": "PrintStmt",
            "expression": self.expression.to_dict(),
            "line": self.line,
        }


class Block(ASTNode):
    """Block of statements: { ... }"""

    def __init__(self, statements: list, line: int = 0):
        self.statements = statements
        self.line = line

    def to_dict(self):
        return {
            "type": "Block",
            "children": [s.to_dict() for s in self.statements],
            "line": self.line,
        }
