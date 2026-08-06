from typing import Dict, List, Any

class InsightsAnalyzer:
    @staticmethod
    def generate_insights(repo_info: Dict[str, Any]) -> Dict[str, Any]:
        files = repo_info.get("files", [])
        ast_nodes = repo_info.get("ast_nodes", [])
        lang_dist = repo_info.get("language_distribution", {})
        total_loc = repo_info.get("total_loc", 0)

        # Calculate percentages
        total_files = len(files) or 1
        language_percentages = {
            lang: round((count / total_files) * 100, 1)
            for lang, count in lang_dist.items()
        }

        # AST node counts
        classes_count = len([n for n in ast_nodes if n.get("node_type") == "class"])
        functions_count = len([n for n in ast_nodes if n.get("node_type") in ["function", "method"]])
        imports_count = len([n for n in ast_nodes if n.get("node_type") == "import"])

        # Folder breakdown
        folder_counts: Dict[str, int] = {}
        for f in files:
            folder = f["rel_path"].split("/")[0] if "/" in f["rel_path"] else "root"
            folder_counts[folder] = folder_counts.get(folder, 0) + 1

        # Largest files by LOC
        sorted_files = sorted(files, key=lambda x: x.get("loc", 0), reverse=True)
        top_largest_files = [
            {"path": f["rel_path"], "loc": f["loc"], "language": f["language"]}
            for f in sorted_files[:6]
        ]

        # Inferred dependencies
        dependencies = set()
        for node in ast_nodes:
            if node.get("node_type") == "import":
                name = node.get("name")
                if name:
                    base_dep = name.split(".")[0].split(",")[0].strip()
                    if base_dep and not base_dep.startswith("."):
                        dependencies.add(base_dep)

        return {
            "summary": {
                "total_files": total_files,
                "total_loc": total_loc,
                "classes_count": classes_count,
                "functions_count": functions_count,
                "imports_count": imports_count,
                "avg_loc_per_file": round(total_loc / total_files, 1)
            },
            "language_distribution": lang_dist,
            "language_percentages": language_percentages,
            "folder_breakdown": folder_counts,
            "top_largest_files": top_largest_files,
            "dependencies": list(dependencies)[:15]
        }
