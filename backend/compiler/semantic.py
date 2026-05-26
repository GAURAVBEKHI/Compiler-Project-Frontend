"""Semantic Analyzer (Agent 3)

Performs type checking, symbol table construction, scope management,
and declaration validation on the AST.
"""

from .errors import SemanticError


# ──────────────── Symbol Table ────────────────

class Symbol:
    """A single symbol entry."""

    def __init__(self, name: str, var_type: str, scope: str, line: int = 0):
        self.name = name
        self.var_type = var_type
        self.scope = scope
        self.line = line

    def to_dict(self):
        return {
            "name": self.name,
            "type": self.var_type,
            "scope": self.scope,
            "line": self.line,
        }


class SymbolTable:
    """Scoped symbol table with nested scope support."""

    def __init__(self):
        self.scopes = [{}]  # stack of scopes
        self.scope_names = ["global"]
        self.all_symbols = []  # flat list for visualization

    def enter_scope(self, name: str):
        self.scopes.append({})
        self.scope_names.append(name)

    def exit_scope(self):
        if len(self.scopes) > 1:
            self.scopes.pop()
            self.scope_names.pop()

    def current_scope_name(self):
        return self.scope_names[-1]

    def declare(self, name: str, var_type: str, line: int = 0) -> Symbol | None:
        """Declare a variable in the current scope. Returns None if already declared."""
        current = self.scopes[-1]
        if name in current:
            return None  # redeclaration
        symbol = Symbol(name, var_type, self.current_scope_name(), line)
        current[name] = symbol
        self.all_symbols.append(symbol)
        return symbol

    def lookup(self, name: str) -> Symbol | None:
        """Look up a variable in all scopes (inner to outer)."""
        for scope in reversed(self.scopes):
            if name in scope:
                return scope[name]
        return None

    def to_dict(self):
        return [s.to_dict() for s in self.all_symbols]


# ──────────────── Type Inference ────────────────

# Operators that produce bool
COMPARISON_OPS = {"==", "!=", "<", ">", "<=", ">=", "&&", "||"}

# Type compatibility matrix for binary operations
# (left_type, op, right_type) → result_type
TYPE_RULES = {
    ("int", "+", "int"): "int",
    ("int", "-", "int"): "int",
    ("int", "*", "int"): "int",
    ("int", "/", "int"): "int",
    ("float", "+", "float"): "float",
    ("float", "-", "float"): "float",
    ("float", "*", "float"): "float",
    ("float", "/", "float"): "float",
    ("int", "+", "float"): "float",
    ("float", "+", "int"): "float",
    ("int", "-", "float"): "float",
    ("float", "-", "int"): "float",
    ("int", "*", "float"): "float",
    ("float", "*", "int"): "float",
    ("int", "/", "float"): "float",
    ("float", "/", "int"): "float",
    ("string", "+", "string"): "string",
    ("bool", "&&", "bool"): "bool",
    ("bool", "||", "bool"): "bool",
}


# ──────────────── Semantic Analyzer ────────────────

class SemanticAnalyzer:
    """Performs semantic checks on the AST."""

    def __init__(self):
        self.symbol_table = SymbolTable()
        self.errors = []
        self.steps = []
        self._step_counter = 0
        self._scope_counter = 0

    def _add_step(self, action: str, description: str, detail: str = ""):
        self._step_counter += 1
        self.steps.append({
            "step": self._step_counter,
            "action": action,
            "description": description,
            "detail": detail,
            "scope": self.symbol_table.current_scope_name(),
        })

    def _add_error(self, message: str, line: int = 0):
        err = SemanticError(message, line)
        self.errors.append(err.to_dict())
        self._add_step("error", message)

    def analyze(self, ast: dict) -> dict:
        """Analyze the AST and return results."""
        self._add_step("start", "Begin semantic analysis")

        if ast and ast.get("type") == "Program":
            for child in ast.get("children", []):
                self._analyze_node(child)

        self._add_step("complete", "Semantic analysis complete")

        return {
            "symbolTable": self.symbol_table.to_dict(),
            "errors": self.errors,
            "steps": self.steps,
            "typeAnnotations": [],
        }

    def _analyze_node(self, node: dict) -> str | None:
        """Analyze a single AST node. Returns the inferred type."""
        if not node:
            return None

        node_type = node.get("type")
        handler = {
            "VarDecl": self._analyze_var_decl,
            "Assignment": self._analyze_assignment,
            "BinaryOp": self._analyze_binary_op,
            "UnaryOp": self._analyze_unary_op,
            "NumberLiteral": self._analyze_number,
            "FloatLiteral": self._analyze_float,
            "StringLiteral": self._analyze_string,
            "BoolLiteral": self._analyze_bool,
            "Identifier": self._analyze_identifier,
            "IfStmt": self._analyze_if_stmt,
            "WhileStmt": self._analyze_while_stmt,
            "PrintStmt": self._analyze_print_stmt,
            "Block": self._analyze_block,
            "Program": self._analyze_program,
        }.get(node_type)

        if handler:
            return handler(node)

        self._add_error(f"Unknown node type: {node_type}", node.get("line", 0))
        return None

    def _analyze_program(self, node: dict) -> str | None:
        for child in node.get("children", []):
            self._analyze_node(child)
        return None

    def _analyze_var_decl(self, node: dict) -> str | None:
        name = node["name"]
        var_type = node["varType"]
        line = node.get("line", 0)

        self._add_step("declare", f"Declaring variable '{name}' as {var_type}", f"line {line}")

        # Check for redeclaration
        existing = self.symbol_table.lookup(name)
        if existing and existing.scope == self.symbol_table.current_scope_name():
            self._add_error(f"Variable '{name}' already declared in this scope", line)
            return var_type

        # Declare the variable
        self.symbol_table.declare(name, var_type, line)

        # Check initial value type
        if node.get("value"):
            value_type = self._analyze_node(node["value"])
            if value_type and value_type != var_type:
                # Allow int → float promotion
                if not (var_type == "float" and value_type == "int"):
                    self._add_error(
                        f"Type mismatch: cannot assign {value_type} to {var_type} variable '{name}'",
                        line,
                    )
            self._add_step(
                "type_check",
                f"Variable '{name}': declared as {var_type}, assigned {value_type}",
            )

        return var_type

    def _analyze_assignment(self, node: dict) -> str | None:
        name = node["name"]
        line = node.get("line", 0)

        self._add_step("lookup", f"Looking up variable '{name}' for assignment")

        symbol = self.symbol_table.lookup(name)
        if not symbol:
            self._add_error(f"Variable '{name}' is not declared", line)
            return None

        value_type = self._analyze_node(node["value"])
        if value_type and value_type != symbol.var_type:
            if not (symbol.var_type == "float" and value_type == "int"):
                self._add_error(
                    f"Type mismatch: cannot assign {value_type} to {symbol.var_type} variable '{name}'",
                    line,
                )

        return symbol.var_type

    def _analyze_binary_op(self, node: dict) -> str | None:
        op = node["operator"]
        left_type = self._analyze_node(node["left"])
        right_type = self._analyze_node(node["right"])
        line = node.get("line", 0)

        if not left_type or not right_type:
            return None

        # Comparison operators always return bool
        if op in COMPARISON_OPS:
            self._add_step("type_check", f"Comparison '{op}': {left_type} {op} {right_type} → bool")
            return "bool"

        # Look up in type rules
        result = TYPE_RULES.get((left_type, op, right_type))
        if result:
            self._add_step("type_check", f"Binary op: {left_type} {op} {right_type} → {result}")
            return result

        self._add_error(
            f"Type mismatch: cannot apply '{op}' to {left_type} and {right_type}",
            line,
        )
        return None

    def _analyze_unary_op(self, node: dict) -> str | None:
        op = node["operator"]
        operand_type = self._analyze_node(node["operand"])

        if op == "-" and operand_type in ("int", "float"):
            return operand_type
        if op == "!" and operand_type == "bool":
            return "bool"

        self._add_error(
            f"Type mismatch: cannot apply unary '{op}' to {operand_type}",
            node.get("line", 0),
        )
        return None

    def _analyze_number(self, node: dict) -> str:
        return "int"

    def _analyze_float(self, node: dict) -> str:
        return "float"

    def _analyze_string(self, node: dict) -> str:
        return "string"

    def _analyze_bool(self, node: dict) -> str:
        return "bool"

    def _analyze_identifier(self, node: dict) -> str | None:
        name = node["name"]
        self._add_step("lookup", f"Looking up variable '{name}'")

        symbol = self.symbol_table.lookup(name)
        if not symbol:
            self._add_error(f"Variable '{name}' is not declared", node.get("line", 0))
            return None

        self._add_step("resolve", f"Resolved '{name}' as {symbol.var_type}")
        return symbol.var_type

    def _analyze_if_stmt(self, node: dict) -> str | None:
        self._add_step("enter_scope", "Entering if-statement scope")

        cond_type = self._analyze_node(node["condition"])
        if cond_type and cond_type != "bool":
            # Allow non-bool conditions (like C), but warn
            self._add_step("warning", f"If condition type is {cond_type}, expected bool")

        # Then block
        self._scope_counter += 1
        self.symbol_table.enter_scope(f"if_{self._scope_counter}")
        for stmt in node.get("thenBlock", []):
            self._analyze_node(stmt)
        self.symbol_table.exit_scope()

        # Else block
        if node.get("elseBlock"):
            self._scope_counter += 1
            self.symbol_table.enter_scope(f"else_{self._scope_counter}")
            for stmt in node["elseBlock"]:
                self._analyze_node(stmt)
            self.symbol_table.exit_scope()

        return None

    def _analyze_while_stmt(self, node: dict) -> str | None:
        self._add_step("enter_scope", "Entering while-loop scope")

        self._analyze_node(node["condition"])

        self._scope_counter += 1
        self.symbol_table.enter_scope(f"while_{self._scope_counter}")
        for stmt in node.get("body", []):
            self._analyze_node(stmt)
        self.symbol_table.exit_scope()

        return None

    def _analyze_print_stmt(self, node: dict) -> str | None:
        self._add_step("analyze", "Analyzing print statement expression")
        self._analyze_node(node["expression"])
        return None

    def _analyze_block(self, node: dict) -> str | None:
        self._scope_counter += 1
        self.symbol_table.enter_scope(f"block_{self._scope_counter}")
        for child in node.get("children", []):
            self._analyze_node(child)
        self.symbol_table.exit_scope()
        return None


def analyze_ast(ast: dict) -> dict:
    """Convenience function to analyze an AST."""
    analyzer = SemanticAnalyzer()
    return analyzer.analyze(ast)
