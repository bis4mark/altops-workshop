# dsa_rules.ps1 — DSA rule definitions for Altops
# Each rule: Id, Description, Pattern (regex), FileGlob, Severity, Note
# Sourced by dsa_audit.ps1; do not run directly.

$DSA_RULES = @(
    @{
        Id          = "R01"
        Severity    = "HIGH"
        Description = "Nested array iteration (O(n^2) risk)"
        # .map/.forEach/.filter/.find with another .map/.filter/.find/.forEach/.some inside
        Pattern     = '\.(map|forEach|filter|find)\s*\([^)]*=>\s*\{[^\}]*\.(map|filter|find|forEach|some)\s*\('
        FileGlob    = "*.js", "*.jsx"
        Note        = "Check if inner list is constant-size. If both scale with data, consider index Map or sort+sweep."
    },
    @{
        Id          = "R02"
        Severity    = "MEDIUM"
        Description = "JSON.parse/stringify inside .map or .forEach (O(n) serialise)"
        Pattern     = '\.(map|forEach)\s*\([^)]*=>[^)]*JSON\.(parse|stringify)\s*\('
        FileGlob    = "*.js", "*.jsx"
        Note        = "Move JSON work outside the loop or batch with a single stringify."
    },
    @{
        Id          = "R03"
        Severity    = "HIGH"
        Description = "localStorage.getItem/setItem inside a loop or iteration"
        # for/while/forEach/.map before the localStorage call on the same line or block
        Pattern     = '(for\s*\(|while\s*\(|\.forEach\s*\(|\.map\s*\()[\s\S]{0,200}localStorage\.(getItem|setItem)'
        FileGlob    = "*.js", "*.jsx"
        Note        = "Batch reads into one JSON blob or use a single getItem+JSON.parse at load time."
        Multiline   = $true
    },
    @{
        Id          = "R04"
        Severity    = "MEDIUM"
        Description = "Array.push inside loop — consider Set for membership checks"
        # push inside for/while/forEach
        Pattern     = '(for\s*\(|while\s*\()[\s\S]{0,300}\.push\s*\('
        FileGlob    = "*.js", "*.jsx"
        Note        = "If push is for deduplication or lookup, replace with Set/Map. If it is a plain accumulator, fine."
        Multiline   = $true
    },
    @{
        Id          = "R05"
        Severity    = "LOW"
        Description = "Unbounded while(true) or for(;;)"
        Pattern     = 'while\s*\(\s*true\s*\)|for\s*\(\s*;\s*;\s*\)'
        FileGlob    = "*.js", "*.jsx"
        Note        = "Confirm a break or return exits the loop on every code path."
    },
    @{
        Id          = "R06"
        Severity    = "HIGH"
        Description = ".sort() with no comparator (lexicographic sort on numbers)"
        Pattern     = '\.sort\s*\(\s*\)'
        FileGlob    = "*.js", "*.jsx"
        Note        = "Add a numeric comparator: .sort((a,b)=>a-b). Default sort is lexicographic."
    },
    @{
        Id          = "R07"
        Severity    = "LOW"
        Description = "Object spread inside .map (O(n) shallow copy every render)"
        Pattern     = '\.map\s*\([^)]*=>\s*\(\s*\{[^}]*\.\.\.'
        FileGlob    = "*.js", "*.jsx"
        Note        = "One shallow copy per item is usually fine. Flag only when list is large and render is hot."
    },
    @{
        Id          = "R08"
        Severity    = "MEDIUM"
        Description = "buildPlan/heavy compute in component body without useMemo"
        # Match const x = buildPlan( but not () => buildPlan( (already inside useMemo)
        Pattern     = 'const\s+\w+\s*=\s*(?!useMemo).*buildPlan\s*\('
        FileGlob    = "*.jsx"
        Note        = "Wrap in useMemo([...deps]) so it only reruns when inputs change, not every render."
    },
    @{
        Id          = "R09"
        Severity    = "MEDIUM"
        Description = "jobs.filter/find in component render body (reruns every render)"
        Pattern     = 'jobs\.(filter|find)\s*\('
        FileGlob    = "*.jsx"
        Note        = "Hoist into useMemo or derive state once in a reducer/selector."
    },
    @{
        Id          = "R10"
        Severity    = "INFO"
        Description = "Date subtraction comparator (NaN risk if value is ISO string)"
        Pattern     = '\(a,\s*b\)\s*=>\s*b\.\w+\s*-\s*a\.\w+'
        FileGlob    = "*.js", "*.jsx"
        Note        = "Confirm the field is a number (epoch ms), not an ISO string; subtract on strings gives NaN."
    }
)
