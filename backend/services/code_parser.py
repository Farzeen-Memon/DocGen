"""
code_parser.py — Tree-sitter AST Parser with Python ast fallback.

Extracts structured information from source files:
  Classes, Functions, Methods, Interfaces, Imports, Dependencies,
  Comments, Docstrings, Folder Structure, Line Numbers.
"""

import os
import ast
import re
from typing import Dict, List, Any, Optional
from dataclasses import dataclass, field, asdict

# ── Tree-sitter optional import ───────────────────────────────────────────────
HAS_TREESITTER = False
try:
    import tree_sitter_python as tspython
    import tree_sitter_javascript as tsjavascript
    import tree_sitter_typescript as tstypescript
    from tree_sitter import Language, Parser as TSParser
    PY_LANGUAGE  = Language(tspython.language())
    JS_LANGUAGE  = Language(tsjavascript.language())
    TS_LANGUAGE  = Language(tstypescript.language_typescript())
    TSX_LANGUAGE = Language(tstypescript.language_tsx())
    HAS_TREESITTER = True
except Exception:
    pass

# ── Extension → language map ──────────────────────────────────────────────────
LANGUAGE_EXTENSIONS: Dict[str, str] = {
    '.py':   'Python',
    '.js':   'JavaScript',
    '.jsx':  'JavaScript (React)',
    '.ts':   'TypeScript',
    '.tsx':  'TypeScript (React)',
    '.html': 'HTML',
    '.css':  'CSS',
    '.scss': 'SCSS',
    '.json': 'JSON',
    '.md':   'Markdown',
    '.go':   'Go',
    '.java': 'Java',
    '.cpp':  'C++',
    '.c':    'C',
    '.rs':   'Rust',
    '.php':  'PHP',
    '.rb':   'Ruby',
    '.sh':   'Shell',
    '.yaml': 'YAML',
    '.yml':  'YAML',
    '.sql':  'SQL',
    '.toml': 'TOML',
    '.env':  'Env',
    '.lock': 'Lock',
}

IGNORED_DIRS = {
    'node_modules', '.git', '.next', '__pycache__', 'venv', '.venv',
    'dist', 'build', '.idea', '.vscode', 'coverage', '.pytest_cache',
    'env', '.env', 'eggs', '.eggs', 'target', 'out', 'bin', '.cache',
}

IGNORED_EXTENSIONS = {'.pyc', '.pyo', '.class', '.o', '.so', '.dll', '.exe',
                       '.whl', '.egg', '.lock', '.ico', '.png', '.jpg', '.jpeg',
                       '.gif', '.svg', '.woff', '.woff2', '.ttf', '.eot',
                       '.mp3', '.mp4', '.zip', '.tar', '.gz', '.pdf'}

MAX_FILE_BYTES = 1_000_000  # 1 MB per file max


@dataclass
class CodeChunk:
    """A semantic chunk of code with full metadata."""
    repo_name:    str = ""
    file_path:    str = ""
    language:     str = ""
    chunk_type:   str = "file_chunk"   # class | function | method | import | file_chunk
    name:         str = ""
    class_name:   str = ""             # parent class if method
    start_line:   int = 1
    end_line:     int = 1
    code_snippet: str = ""
    docstring:    str = ""
    args:         List[str] = field(default_factory=list)
    bases:        List[str] = field(default_factory=list)
    methods:      List[str] = field(default_factory=list)
    imports:      List[str] = field(default_factory=list)
    is_async:     bool = False
    text:         str = ""             # searchable text blob

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class FileInfo:
    rel_path:    str
    file_name:   str
    language:    str
    extension:   str
    loc:         int
    total_lines: int
    size_bytes:  int


class CodeParser:
    """
    Parses a repository directory using Tree-sitter (with Python ast fallback).
    Returns structured file metadata, AST nodes, and semantic code chunks.
    """

    def __init__(self, repo_path: str, repo_name: str = "repository"):
        self.repo_path = os.path.abspath(repo_path)
        self.repo_name = repo_name
        self.files_meta: List[Dict[str, Any]] = []
        self.ast_nodes:  List[Dict[str, Any]] = []
        self.chunks:     List[CodeChunk] = []
        self.language_stats: Dict[str, int] = {}
        self.total_loc = 0
        self.folder_structure: Dict[str, List[str]] = {}

    # ─────────────────────────────────────────────────────────────────────────
    # Public API
    # ─────────────────────────────────────────────────────────────────────────

    def parse_repository(self) -> Dict[str, Any]:
        """Walk the repository and extract all code intelligence."""
        self.files_meta = []
        self.ast_nodes  = []
        self.chunks     = []
        self.language_stats = {}
        self.total_loc  = 0
        self.folder_structure = {}

        for root, dirs, files in os.walk(self.repo_path):
            dirs[:] = [d for d in dirs
                       if d not in IGNORED_DIRS and not d.startswith('.')]

            for file_name in files:
                if file_name.startswith('.'):
                    continue

                full_path = os.path.join(root, file_name)
                rel_path  = os.path.relpath(full_path, self.repo_path).replace('\\', '/')
                ext       = os.path.splitext(file_name)[1].lower()

                if ext in IGNORED_EXTENSIONS:
                    continue
                if os.path.getsize(full_path) > MAX_FILE_BYTES:
                    continue

                lang = LANGUAGE_EXTENSIONS.get(ext, 'Other')

                try:
                    with open(full_path, 'r', encoding='utf-8', errors='ignore') as f:
                        content = f.read()
                except Exception:
                    continue

                lines = content.splitlines()
                loc = len([l for l in lines
                           if l.strip()
                           and not l.strip().startswith('#')
                           and not l.strip().startswith('//')])
                self.total_loc += loc
                self.language_stats[lang] = self.language_stats.get(lang, 0) + 1

                # Folder structure
                folder = os.path.dirname(rel_path) or 'root'
                self.folder_structure.setdefault(folder, []).append(file_name)

                file_info = FileInfo(
                    rel_path=rel_path,
                    file_name=file_name,
                    language=lang,
                    extension=ext,
                    loc=loc,
                    total_lines=len(lines),
                    size_bytes=len(content.encode('utf-8'))
                )
                self.files_meta.append(asdict(file_info))

                # Parse AST nodes & build semantic chunks
                if ext == '.py':
                    self._parse_python(rel_path, content)
                elif ext in ('.js', '.jsx', '.ts', '.tsx'):
                    if HAS_TREESITTER:
                        self._parse_js_ts_treesitter(rel_path, content, ext)
                    else:
                        self._parse_javascript_regex(rel_path, content)
                else:
                    self._parse_generic(rel_path, content, lang)

                # Always produce file-level chunk for non-code files
                if ext not in ('.py', '.js', '.jsx', '.ts', '.tsx') and lang != 'Other':
                    self._add_file_chunk(rel_path, content, lang, lines)

        return {
            'files_count':           len(self.files_meta),
            'total_loc':             self.total_loc,
            'language_distribution': self.language_stats,
            'files':                 self.files_meta,
            'ast_nodes':             self.ast_nodes,
            'chunks':                [c.to_dict() for c in self.chunks],
            'folder_structure':      self.folder_structure,
        }

    # ─────────────────────────────────────────────────────────────────────────
    # Python AST parser (built-in)
    # ─────────────────────────────────────────────────────────────────────────

    def _parse_python(self, rel_path: str, code: str):
        if HAS_TREESITTER:
            self._parse_python_treesitter(rel_path, code)
        else:
            self._parse_python_ast(rel_path, code)

    def _parse_python_ast(self, rel_path: str, code: str):
        try:
            tree = ast.parse(code)
        except Exception:
            self._parse_generic(rel_path, code, 'Python')
            return

        lines = code.splitlines()

        for node in ast.walk(tree):
            if isinstance(node, ast.ClassDef):
                docstring = ast.get_docstring(node) or ""
                bases     = [self._ast_name(b) for b in node.bases]
                methods   = [n.name for n in node.body
                             if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]
                snippet   = self._lines_slice(lines, node.lineno, getattr(node, 'end_lineno', node.lineno))
                node_dict = {
                    'file_path': rel_path, 'node_type': 'class', 'name': node.name,
                    'start_line': node.lineno,
                    'end_line': getattr(node, 'end_lineno', node.lineno),
                    'docstring': docstring, 'bases': bases, 'methods': methods,
                    'code_snippet': snippet,
                }
                self.ast_nodes.append(node_dict)
                self.chunks.append(CodeChunk(
                    repo_name=self.repo_name, file_path=rel_path, language='Python',
                    chunk_type='class', name=node.name,
                    start_line=node.lineno, end_line=getattr(node, 'end_lineno', node.lineno),
                    code_snippet=snippet, docstring=docstring, bases=bases, methods=methods,
                    text=f"class {node.name} in {rel_path}: {docstring} {snippet}"
                ))

            elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                docstring = ast.get_docstring(node) or ""
                args      = [a.arg for a in node.args.args]
                is_async  = isinstance(node, ast.AsyncFunctionDef)
                snippet   = self._lines_slice(lines, node.lineno, getattr(node, 'end_lineno', node.lineno))
                chunk_type = 'function'
                node_dict = {
                    'file_path': rel_path, 'node_type': 'function', 'name': node.name,
                    'start_line': node.lineno,
                    'end_line': getattr(node, 'end_lineno', node.lineno),
                    'docstring': docstring, 'args': args, 'is_async': is_async,
                    'code_snippet': snippet,
                }
                self.ast_nodes.append(node_dict)
                self.chunks.append(CodeChunk(
                    repo_name=self.repo_name, file_path=rel_path, language='Python',
                    chunk_type=chunk_type, name=node.name,
                    start_line=node.lineno, end_line=getattr(node, 'end_lineno', node.lineno),
                    code_snippet=snippet, docstring=docstring, args=args, is_async=is_async,
                    text=f"{'async ' if is_async else ''}function {node.name}({', '.join(args)}) in {rel_path}: {docstring} {snippet}"
                ))

            elif isinstance(node, (ast.Import, ast.ImportFrom)):
                if isinstance(node, ast.Import):
                    names  = [alias.name for alias in node.names]
                    module = None
                else:
                    names  = [alias.name for alias in node.names]
                    module = node.module
                snippet = self._lines_slice(lines, node.lineno, node.lineno)
                node_dict = {
                    'file_path': rel_path, 'node_type': 'import',
                    'name': module or ', '.join(names),
                    'imported_symbols': names,
                    'start_line': node.lineno, 'end_line': node.lineno,
                    'code_snippet': snippet,
                }
                self.ast_nodes.append(node_dict)
                self.chunks.append(CodeChunk(
                    repo_name=self.repo_name, file_path=rel_path, language='Python',
                    chunk_type='import', name=module or ', '.join(names[:3]),
                    start_line=node.lineno, end_line=node.lineno,
                    code_snippet=snippet, imports=names,
                    text=f"import {module or ', '.join(names)} in {rel_path}"
                ))

    # ─────────────────────────────────────────────────────────────────────────
    # Tree-sitter Python parser
    # ─────────────────────────────────────────────────────────────────────────

    def _parse_python_treesitter(self, rel_path: str, code: str):
        try:
            parser  = TSParser(PY_LANGUAGE)
            tree    = parser.parse(code.encode('utf-8'))
            lines   = code.splitlines()
            self._walk_treesitter_python(tree.root_node, rel_path, lines, code)
        except Exception:
            self._parse_python_ast(rel_path, code)

    def _walk_treesitter_python(self, node, rel_path: str, lines: List[str], code: str, class_name: str = ""):
        if node.type == 'class_definition':
            name_node = node.child_by_field_name('name')
            name      = name_node.text.decode('utf-8') if name_node else 'UnknownClass'
            start     = node.start_point[0] + 1
            end       = node.end_point[0] + 1
            snippet   = self._lines_slice(lines, start, end, max_lines=80)
            docstring = self._extract_docstring_ts(node, code)
            bases     = self._extract_ts_bases(node, code)
            methods   = [c.child_by_field_name('name').text.decode('utf-8')
                         for c in node.children
                         if c.type == 'function_definition' and c.child_by_field_name('name')]
            nd = {'file_path': rel_path, 'node_type': 'class', 'name': name,
                  'start_line': start, 'end_line': end, 'docstring': docstring,
                  'bases': bases, 'methods': methods, 'code_snippet': snippet}
            self.ast_nodes.append(nd)
            self.chunks.append(CodeChunk(
                repo_name=self.repo_name, file_path=rel_path, language='Python',
                chunk_type='class', name=name, start_line=start, end_line=end,
                code_snippet=snippet, docstring=docstring, bases=bases, methods=methods,
                text=f"class {name} in {rel_path}: {docstring} {snippet}"
            ))
            # Walk children to find methods
            for child in node.children:
                self._walk_treesitter_python(child, rel_path, lines, code, class_name=name)

        elif node.type in ('function_definition', 'async_function_def'):
            name_node  = node.child_by_field_name('name')
            name       = name_node.text.decode('utf-8') if name_node else 'unknown_fn'
            is_async   = node.type == 'async_function_def'
            start      = node.start_point[0] + 1
            end        = node.end_point[0] + 1
            snippet    = self._lines_slice(lines, start, end, max_lines=60)
            docstring  = self._extract_docstring_ts(node, code)
            args       = self._extract_ts_args(node, code)
            ctype      = 'method' if class_name else 'function'
            nd = {'file_path': rel_path, 'node_type': ctype, 'name': name,
                  'start_line': start, 'end_line': end, 'docstring': docstring,
                  'args': args, 'is_async': is_async, 'code_snippet': snippet}
            self.ast_nodes.append(nd)
            self.chunks.append(CodeChunk(
                repo_name=self.repo_name, file_path=rel_path, language='Python',
                chunk_type=ctype, name=name, class_name=class_name,
                start_line=start, end_line=end, code_snippet=snippet,
                docstring=docstring, args=args, is_async=is_async,
                text=f"{'async ' if is_async else ''}def {name}({', '.join(args)}) in {rel_path}: {docstring} {snippet}"
            ))
        else:
            for child in node.children:
                self._walk_treesitter_python(child, rel_path, lines, code, class_name=class_name)

    # ─────────────────────────────────────────────────────────────────────────
    # Tree-sitter JS/TS parser
    # ─────────────────────────────────────────────────────────────────────────

    def _parse_js_ts_treesitter(self, rel_path: str, code: str, ext: str):
        try:
            lang_map = {'.js': JS_LANGUAGE, '.jsx': JS_LANGUAGE,
                        '.ts': TS_LANGUAGE, '.tsx': TSX_LANGUAGE}
            lang     = lang_map.get(ext, TS_LANGUAGE)
            lang_name = LANGUAGE_EXTENSIONS.get(ext, 'JavaScript')
            parser   = TSParser(lang)
            tree     = parser.parse(code.encode('utf-8'))
            lines    = code.splitlines()
            self._walk_treesitter_js(tree.root_node, rel_path, lines, code, lang_name)
        except Exception:
            self._parse_javascript_regex(rel_path, code)

    def _walk_treesitter_js(self, node, rel_path, lines, code, lang_name, class_name=""):
        if node.type == 'class_declaration':
            name_node = node.child_by_field_name('name')
            name      = name_node.text.decode('utf-8') if name_node else 'UnknownClass'
            start     = node.start_point[0] + 1
            end       = node.end_point[0] + 1
            snippet   = self._lines_slice(lines, start, end, max_lines=80)
            methods   = []
            body_node = node.child_by_field_name('body')
            if body_node:
                for child in body_node.children:
                    if child.type == 'method_definition':
                        m = child.child_by_field_name('name')
                        if m:
                            methods.append(m.text.decode('utf-8'))
            nd = {'file_path': rel_path, 'node_type': 'class', 'name': name,
                  'start_line': start, 'end_line': end, 'bases': [], 'methods': methods,
                  'code_snippet': snippet}
            self.ast_nodes.append(nd)
            self.chunks.append(CodeChunk(
                repo_name=self.repo_name, file_path=rel_path, language=lang_name,
                chunk_type='class', name=name, start_line=start, end_line=end,
                code_snippet=snippet, methods=methods,
                text=f"class {name} in {rel_path}: {snippet}"
            ))

        elif node.type in ('function_declaration', 'function_expression',
                           'arrow_function', 'method_definition'):
            name_node = node.child_by_field_name('name')
            name      = name_node.text.decode('utf-8') if name_node else 'anonymous'
            start     = node.start_point[0] + 1
            end       = node.end_point[0] + 1
            snippet   = self._lines_slice(lines, start, end, max_lines=50)
            ctype     = 'method' if class_name else 'function'
            nd = {'file_path': rel_path, 'node_type': ctype, 'name': name,
                  'start_line': start, 'end_line': end, 'code_snippet': snippet}
            self.ast_nodes.append(nd)
            self.chunks.append(CodeChunk(
                repo_name=self.repo_name, file_path=rel_path, language=lang_name,
                chunk_type=ctype, name=name, class_name=class_name,
                start_line=start, end_line=end, code_snippet=snippet,
                text=f"function {name} in {rel_path}: {snippet}"
            ))

        for child in node.children:
            self._walk_treesitter_js(child, rel_path, lines, code, lang_name,
                                     class_name=class_name if node.type == 'class_declaration' else class_name)

    # ─────────────────────────────────────────────────────────────────────────
    # Regex-based JS/TS fallback
    # ─────────────────────────────────────────────────────────────────────────

    def _parse_javascript_regex(self, rel_path: str, code: str):
        lines = code.splitlines()
        func_re       = re.compile(r'(?:export\s+)?(?:async\s+)?function\s+([a-zA-Z0-9_$]+)\s*\(([^)]*)\)')
        arrow_re      = re.compile(r'(?:export\s+)?const\s+([a-zA-Z0-9_$]+)\s*=\s*(?:async\s*)?\(([^)]*)\)\s*=>')
        class_re      = re.compile(r'(?:export\s+)?(?:default\s+)?class\s+([a-zA-Z0-9_$]+)')
        interface_re  = re.compile(r'(?:export\s+)?interface\s+([a-zA-Z0-9_$]+)')

        for i, line in enumerate(lines, 1):
            for pattern, ctype in [(func_re, 'function'), (arrow_re, 'function'),
                                   (class_re, 'class'), (interface_re, 'class')]:
                m = pattern.search(line)
                if m:
                    name    = m.group(1)
                    args    = []
                    if ctype == 'function' and len(m.groups()) >= 2:
                        args = [a.strip() for a in m.group(2).split(',') if a.strip()]
                    end_l   = min(i + 20, len(lines))
                    snippet = '\n'.join(lines[i-1:end_l])
                    nd = {'file_path': rel_path, 'node_type': ctype, 'name': name,
                          'start_line': i, 'end_line': end_l, 'code_snippet': snippet,
                          'args': args}
                    self.ast_nodes.append(nd)
                    self.chunks.append(CodeChunk(
                        repo_name=self.repo_name, file_path=rel_path, language='JavaScript',
                        chunk_type=ctype, name=name, start_line=i, end_line=end_l,
                        code_snippet=snippet, args=args,
                        text=f"{ctype} {name} in {rel_path}: {snippet}"
                    ))
                    break

    # ─────────────────────────────────────────────────────────────────────────
    # Generic pattern matcher (Go, Rust, Java, etc.)
    # ─────────────────────────────────────────────────────────────────────────

    def _parse_generic(self, rel_path: str, code: str, language: str):
        lines = code.splitlines()
        patterns = [
            (re.compile(r'\bdef\s+([a-zA-Z0-9_]+)'),    'function'),
            (re.compile(r'\bfunc\s+([a-zA-Z0-9_]+)'),   'function'),
            (re.compile(r'\bfunction\s+([a-zA-Z0-9_]+)'),'function'),
            (re.compile(r'\bfn\s+([a-zA-Z0-9_]+)'),     'function'),
            (re.compile(r'\bclass\s+([a-zA-Z0-9_]+)'),  'class'),
            (re.compile(r'\bstruct\s+([a-zA-Z0-9_]+)'), 'class'),
            (re.compile(r'\binterface\s+([a-zA-Z0-9_]+)'), 'class'),
        ]
        for i, line in enumerate(lines, 1):
            for pattern, ctype in patterns:
                m = pattern.search(line)
                if m:
                    name    = m.group(1)
                    end_l   = min(i + 15, len(lines))
                    snippet = '\n'.join(lines[i-1:end_l])
                    nd = {'file_path': rel_path, 'node_type': ctype, 'name': name,
                          'start_line': i, 'end_line': end_l, 'code_snippet': snippet}
                    self.ast_nodes.append(nd)
                    self.chunks.append(CodeChunk(
                        repo_name=self.repo_name, file_path=rel_path, language=language,
                        chunk_type=ctype, name=name, start_line=i, end_line=end_l,
                        code_snippet=snippet,
                        text=f"{ctype} {name} in {rel_path} ({language}): {snippet}"
                    ))
                    break

    def _add_file_chunk(self, rel_path: str, content: str, lang: str, lines: List[str]):
        """Add a single chunk for an entire non-code config/markdown file."""
        snippet = '\n'.join(lines[:60])
        self.chunks.append(CodeChunk(
            repo_name=self.repo_name, file_path=rel_path, language=lang,
            chunk_type='file_chunk', name=os.path.basename(rel_path),
            start_line=1, end_line=min(60, len(lines)),
            code_snippet=snippet,
            text=f"file {rel_path} ({lang}): {snippet}"
        ))

    # ─────────────────────────────────────────────────────────────────────────
    # Tree-sitter helpers
    # ─────────────────────────────────────────────────────────────────────────

    def _extract_docstring_ts(self, node, code: str) -> str:
        """Extract docstring from first string child of a function/class body."""
        try:
            for child in node.children:
                if child.type == 'block' or child.type == 'body':
                    for c in child.children:
                        if c.type == 'expression_statement':
                            for cc in c.children:
                                if cc.type == 'string':
                                    raw = code[cc.start_byte:cc.end_byte]
                                    return raw.strip('\'"').strip()
        except Exception:
            pass
        return ""

    def _extract_ts_args(self, node, code: str) -> List[str]:
        try:
            params_node = node.child_by_field_name('parameters')
            if params_node:
                raw = code[params_node.start_byte:params_node.end_byte]
                raw = raw.strip('()')
                return [a.split(':')[0].strip() for a in raw.split(',') if a.strip()]
        except Exception:
            pass
        return []

    def _extract_ts_bases(self, node, code: str) -> List[str]:
        try:
            bases = []
            for child in node.children:
                if child.type == 'argument_list':
                    raw = code[child.start_byte:child.end_byte]
                    bases = [a.strip() for a in raw.strip('()').split(',') if a.strip()]
            return bases
        except Exception:
            return []

    # ─────────────────────────────────────────────────────────────────────────
    # Utilities
    # ─────────────────────────────────────────────────────────────────────────

    def _lines_slice(self, lines: List[str], start: int, end: int, max_lines: int = 100) -> str:
        s = max(0, start - 1)
        e = min(len(lines), min(end, start + max_lines - 1))
        return '\n'.join(lines[s:e])

    def _ast_name(self, node: ast.AST) -> str:
        if isinstance(node, ast.Name):
            return node.id
        elif isinstance(node, ast.Attribute):
            return f"{self._ast_name(node.value)}.{node.attr}"
        return "Unknown"
