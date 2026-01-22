import Editor from '@monaco-editor/react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Language } from '@/lib/types';

interface CodeEditorProps {
  code: string;
  language: Language;
  onCodeChange: (code: string) => void;
  onLanguageChange: (language: Language) => void;
}

const defaultCode: Record<Language, string> = {
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    // Your code here
    
    return 0;
}`,
  python: `# Your code here
`,
};

export function CodeEditor({ code, language, onCodeChange, onLanguageChange }: CodeEditorProps) {
  const handleLanguageChange = (newLanguage: Language) => {
    onLanguageChange(newLanguage);
    if (!code || code === defaultCode[language]) {
      onCodeChange(defaultCode[newLanguage]);
    }
  };

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-muted border-b border-border">
        <span className="text-sm font-medium">Code Editor</span>
        <Select value={language} onValueChange={(value) => handleLanguageChange(value as Language)}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cpp">C++ 17</SelectItem>
            <SelectItem value="python">Python 3</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Editor
        height="400px"
        language={language === 'cpp' ? 'cpp' : 'python'}
        value={code || defaultCode[language]}
        onChange={(value) => onCodeChange(value || '')}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: "'JetBrains Mono', monospace",
          lineNumbers: 'on',
          automaticLayout: true,
          tabSize: 4,
          scrollBeyondLastLine: false,
        }}
      />
    </div>
  );
}
