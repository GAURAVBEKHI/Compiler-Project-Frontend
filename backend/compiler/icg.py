"""Intermediate Code Generator (Three-Address Code)

Converts an AST into Three-Address Code (TAC) instructions.
Handles arithmetic, comparisons, control flow (if/else, while), assignments, and print.
"""


class ICGenerator:
    """Generates three-address code from an AST."""

    def __init__(self):
        self.instructions = []
        self.temp_counter = 0
        self.label_counter = 0
        self.steps = []
        self._step_counter = 0

    def _new_temp(self) -> str:
        self.temp_counter += 1
        return f"t{self.temp_counter}"

    def _new_label(self) -> str:
        self.label_counter += 1
        return f"L{self.label_counter}"

    def _emit(self, instruction: str):
        self.instructions.append(instruction)
        self._step_counter += 1
        self.steps.append({
            "step": self._step_counter,
            "action": "emit",
            "instruction": instruction,
            "totalInstructions": len(self.instructions),
        })

    def generate(self, ast: dict) -> dict:
        """Generate TAC from the AST."""
        self._step_counter += 1
        self.steps.append({
            "step": self._step_counter,
            "action": "start",
            "instruction": "--- Begin ICG ---",
            "totalInstructions": 0,
        })

        if ast and ast.get("type") == "Program":
            for child in ast.get("children", []):
                self._gen_node(child)

        self._step_counter += 1
        self.steps.append({
            "step": self._step_counter,
            "action": "complete",
            "instruction": "--- ICG Complete ---",
            "totalInstructions": len(self.instructions),
        })

        return {
            "instructions": self.instructions,
            "steps": self.steps,
            "tempCount": self.temp_counter,
            "labelCount": self.label_counter,
        }

    def _gen_node(self, node: dict) -> str | None:
        """Generate code for a node. Returns the temp/var holding the result."""
        if not node:
            return None

        node_type = node.get("type")

        handler = {
            "VarDecl": self._gen_var_decl,
            "Assignment": self._gen_assignment,
            "BinaryOp": self._gen_binary_op,
            "UnaryOp": self._gen_unary_op,
            "NumberLiteral": self._gen_literal,
            "FloatLiteral": self._gen_literal,
            "StringLiteral": self._gen_string_literal,
            "BoolLiteral": self._gen_literal,
            "Identifier": self._gen_identifier,
            "IfStmt": self._gen_if_stmt,
            "WhileStmt": self._gen_while_stmt,
            "PrintStmt": self._gen_print_stmt,
            "Block": self._gen_block,
            "Program": self._gen_program,
        }.get(node_type)

        if handler:
            return handler(node)
        return None

    def _gen_program(self, node: dict) -> None:
        for child in node.get("children", []):
            self._gen_node(child)

    def _gen_var_decl(self, node: dict) -> str:
        name = node["name"]
        if node.get("value"):
            value_result = self._gen_node(node["value"])
            self._emit(f"{name} = {value_result}")
        return name

    def _gen_assignment(self, node: dict) -> str:
        name = node["name"]
        value_result = self._gen_node(node["value"])
        self._emit(f"{name} = {value_result}")
        return name

    def _gen_binary_op(self, node: dict) -> str:
        left = self._gen_node(node["left"])
        right = self._gen_node(node["right"])
        temp = self._new_temp()
        op = node["operator"]
        self._emit(f"{temp} = {left} {op} {right}")
        return temp

    def _gen_unary_op(self, node: dict) -> str:
        operand = self._gen_node(node["operand"])
        temp = self._new_temp()
        op = node["operator"]
        self._emit(f"{temp} = {op}{operand}")
        return temp

    def _gen_literal(self, node: dict) -> str:
        return str(node["value"])

    def _gen_string_literal(self, node: dict) -> str:
        return f'"{node["value"]}"'

    def _gen_identifier(self, node: dict) -> str:
        return node["name"]

    def _gen_if_stmt(self, node: dict) -> None:
        cond = self._gen_node(node["condition"])
        else_label = self._new_label()
        end_label = self._new_label()

        has_else = bool(node.get("elseBlock"))

        if has_else:
            self._emit(f"if_false {cond} goto {else_label}")
        else:
            self._emit(f"if_false {cond} goto {end_label}")

        # Then block
        for stmt in node.get("thenBlock", []):
            self._gen_node(stmt)

        if has_else:
            self._emit(f"goto {end_label}")
            self._emit(f"{else_label}:")
            for stmt in node["elseBlock"]:
                self._gen_node(stmt)

        self._emit(f"{end_label}:")

    def _gen_while_stmt(self, node: dict) -> None:
        start_label = self._new_label()
        end_label = self._new_label()

        self._emit(f"{start_label}:")
        cond = self._gen_node(node["condition"])
        self._emit(f"if_false {cond} goto {end_label}")

        for stmt in node.get("body", []):
            self._gen_node(stmt)

        self._emit(f"goto {start_label}")
        self._emit(f"{end_label}:")

    def _gen_print_stmt(self, node: dict) -> None:
        result = self._gen_node(node["expression"])
        self._emit(f"print {result}")

    def _gen_block(self, node: dict) -> None:
        for child in node.get("children", []):
            self._gen_node(child)


def generate_ic(ast: dict) -> dict:
    """Convenience function to generate IC from an AST."""
    gen = ICGenerator()
    return gen.generate(ast)
