"""API routes for the compiler phases."""

import time
from fastapi import APIRouter
from .schemas import CompileRequest
from ..compiler.lexer import tokenize
from ..compiler.parser import parse_tokens
from ..compiler.semantic import analyze_ast
from ..compiler.icg import generate_ic
from ..compiler.samples import SAMPLES

router = APIRouter(prefix="/api")


@router.post("/compile")
async def compile_full(request: CompileRequest):
    """Run all 4 compiler phases and return combined results."""
    all_errors = []
    performance = {}
    phases_completed = []

    # Phase 1: Lexical Analysis
    t0 = time.perf_counter()
    lexer_result = tokenize(request.source_code)
    performance["lexer"] = round((time.perf_counter() - t0) * 1000, 2)
    phases_completed.append("lexer")
    all_errors.extend(lexer_result["errors"])

    # Phase 2: Syntax Analysis
    t0 = time.perf_counter()
    parser_result = parse_tokens(lexer_result["tokens"])
    performance["parser"] = round((time.perf_counter() - t0) * 1000, 2)
    phases_completed.append("parser")
    all_errors.extend(parser_result["errors"])

    # Phase 3: Semantic Analysis
    t0 = time.perf_counter()
    semantic_result = {}
    if parser_result["ast"]:
        semantic_result = analyze_ast(parser_result["ast"])
        all_errors.extend(semantic_result.get("errors", []))
    else:
        semantic_result = {
            "symbolTable": [],
            "errors": [],
            "steps": [{"step": 1, "action": "skip", "description": "Skipped due to parse errors", "detail": "", "scope": "global"}],
            "typeAnnotations": [],
        }
    performance["semantic"] = round((time.perf_counter() - t0) * 1000, 2)
    phases_completed.append("semantic")

    # Phase 4: ICG
    t0 = time.perf_counter()
    icg_result = {}
    if parser_result["ast"] and not semantic_result.get("errors"):
        icg_result = generate_ic(parser_result["ast"])
    else:
        icg_result = {
            "instructions": [],
            "steps": [{"step": 1, "action": "skip", "instruction": "Skipped due to earlier errors", "totalInstructions": 0}],
            "tempCount": 0,
            "labelCount": 0,
        }
    performance["icg"] = round((time.perf_counter() - t0) * 1000, 2)
    phases_completed.append("icg")

    performance["total"] = round(sum(performance.values()), 2)

    return {
        "lexer": lexer_result,
        "parser": parser_result,
        "semantic": semantic_result,
        "icg": icg_result,
        "errors": all_errors,
        "phases": phases_completed,
        "performance": performance,
    }


@router.post("/lexer")
async def run_lexer(request: CompileRequest):
    """Run only the lexical analysis phase."""
    t0 = time.perf_counter()
    result = tokenize(request.source_code)
    elapsed = round((time.perf_counter() - t0) * 1000, 2)
    return {**result, "performance": {"lexer": elapsed}}


@router.post("/parser")
async def run_parser(request: CompileRequest):
    """Run lexer + parser phases."""
    lexer_result = tokenize(request.source_code)
    t0 = time.perf_counter()
    parser_result = parse_tokens(lexer_result["tokens"])
    elapsed = round((time.perf_counter() - t0) * 1000, 2)
    return {**parser_result, "tokens": lexer_result["tokens"], "performance": {"parser": elapsed}}


@router.post("/semantic")
async def run_semantic(request: CompileRequest):
    """Run lexer + parser + semantic phases."""
    lexer_result = tokenize(request.source_code)
    parser_result = parse_tokens(lexer_result["tokens"])
    t0 = time.perf_counter()
    if parser_result["ast"]:
        semantic_result = analyze_ast(parser_result["ast"])
    else:
        semantic_result = {"symbolTable": [], "errors": [], "steps": [], "typeAnnotations": []}
    elapsed = round((time.perf_counter() - t0) * 1000, 2)
    return {**semantic_result, "performance": {"semantic": elapsed}}


@router.post("/icg")
async def run_icg(request: CompileRequest):
    """Run full pipeline and return only ICG output."""
    lexer_result = tokenize(request.source_code)
    parser_result = parse_tokens(lexer_result["tokens"])
    if parser_result["ast"]:
        semantic_result = analyze_ast(parser_result["ast"])
        if not semantic_result.get("errors"):
            t0 = time.perf_counter()
            icg_result = generate_ic(parser_result["ast"])
            elapsed = round((time.perf_counter() - t0) * 1000, 2)
            return {**icg_result, "performance": {"icg": elapsed}}
    return {"instructions": [], "steps": [], "tempCount": 0, "labelCount": 0, "performance": {"icg": 0}}


@router.get("/samples")
async def get_samples():
    """Return preloaded sample programs."""
    return {"samples": SAMPLES}
