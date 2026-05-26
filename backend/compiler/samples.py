"""Preloaded sample programs for demonstration."""

SAMPLES = [
    {
        "id": "basic_arithmetic",
        "name": "Basic Arithmetic",
        "description": "Simple variable declarations and arithmetic operations",
        "code": """int x = 5;
int y = 10;
int z = x + y;
print(z);""",
        "category": "valid",
    },
    {
        "id": "if_else",
        "name": "If-Else Statement",
        "description": "Conditional branching with if-else",
        "code": """int age = 18;
bool canVote = age >= 18;
if (canVote) {
    print(1);
} else {
    print(0);
}""",
        "category": "valid",
    },
    {
        "id": "while_loop",
        "name": "While Loop",
        "description": "Loop with counter and accumulator",
        "code": """int i = 0;
int sum = 0;
while (i < 5) {
    sum = sum + i;
    i = i + 1;
}
print(sum);""",
        "category": "valid",
    },
    {
        "id": "float_math",
        "name": "Float Arithmetic",
        "description": "Float type operations and mixed-type expressions",
        "code": """float pi = 3.14;
float radius = 5.0;
float area = pi * radius * radius;
print(area);""",
        "category": "valid",
    },
    {
        "id": "string_ops",
        "name": "String Operations",
        "description": "String variable declarations and concatenation",
        "code": """string greeting = "Hello";
string name = "World";
string message = greeting + name;
print(message);""",
        "category": "valid",
    },
    {
        "id": "nested_if",
        "name": "Nested Conditions",
        "description": "Nested if-else blocks with multiple conditions",
        "code": """int x = 10;
int y = 20;
if (x > 5) {
    if (y > 15) {
        int result = x + y;
        print(result);
    } else {
        print(x);
    }
}""",
        "category": "valid",
    },
    {
        "id": "complex_expression",
        "name": "Complex Expressions",
        "description": "Mixed operators with precedence",
        "code": """int a = 2;
int b = 3;
int c = 4;
int result = a + b * c - a;
print(result);
bool check = result > 10;
print(check);""",
        "category": "valid",
    },
    {
        "id": "syntax_error_1",
        "name": "Missing Semicolon",
        "description": "Syntax error: missing semicolons",
        "code": """int x = 5
int y = 10;""",
        "category": "syntax_error",
    },
    {
        "id": "syntax_error_2",
        "name": "Missing Expression",
        "description": "Syntax error: incomplete assignment",
        "code": """int x = ;
int y = 10;""",
        "category": "syntax_error",
    },
    {
        "id": "syntax_error_3",
        "name": "Unmatched Braces",
        "description": "Syntax error: missing closing brace",
        "code": """if (true) {
    int x = 5;
    print(x);
""",
        "category": "syntax_error",
    },
    {
        "id": "semantic_error_1",
        "name": "Undeclared Variable",
        "description": "Semantic error: using undeclared variable",
        "code": """int x = 5;
int y = x + z;
print(y);""",
        "category": "semantic_error",
    },
    {
        "id": "semantic_error_2",
        "name": "Type Mismatch",
        "description": "Semantic error: assigning wrong type",
        "code": """int x = 5;
string y = x + 3;
print(y);""",
        "category": "semantic_error",
    },
    {
        "id": "semantic_error_3",
        "name": "Redeclaration",
        "description": "Semantic error: variable declared twice in same scope",
        "code": """int x = 5;
int x = 10;
print(x);""",
        "category": "semantic_error",
    },
]
