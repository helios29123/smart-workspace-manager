import { FileNode } from './FileTree.js';

class TrieNode {
    children: Map<string, TrieNode> = new Map();
    files: FileNode[] = [];
}

export class FileTrie {
    private root: TrieNode = new TrieNode();

    public insert(file: FileNode): void {
        let current: TrieNode = this.root;
        const name = file.name.toLowerCase();
        for (const char of name) {
            let nextNode = current.children.get(char);
            if (!nextNode) {
                nextNode = new TrieNode();
                current.children.set(char, nextNode);
            }
            current = nextNode;
        }
        current.files.push(file);
    }

    public searchByPrefix(prefix: string, limit = 20): FileNode[] {
        if (!prefix) {
            return [];
        }

        let current: TrieNode = this.root;
        const normalizedPrefix = prefix.toLowerCase();

        for (const char of normalizedPrefix) {
            const nextNode = current.children.get(char);
            if (!nextNode) {
                return [];
            }
            current = nextNode;
        }
        const results: FileNode[] = [];

        const collect = (node: TrieNode): void => {
            if (results.length >= limit) {
                return;
            }
            for (const file of node.files) {
                if (results.length >= limit) {
                    return;
                }
                results.push(file);
            }
            for (const childNode of node.children.values()) {
                collect(childNode);
            }
        };
        collect(current);
        return results;
    }
}
