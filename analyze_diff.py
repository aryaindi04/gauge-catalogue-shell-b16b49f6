import re

def is_formatting_change(line_minus, line_plus):
    # Remove all whitespace
    m = re.sub(r'\s+', '', line_minus)
    p = re.sub(r'\s+', '', line_plus)
    # Replace single quotes with double quotes
    m = m.replace("'", '"')
    p = p.replace("'", '"')
    # Remove trailing commas
    m = m.rstrip(',')
    p = p.rstrip(',')
    # Remove trailing semicolons
    m = m.rstrip(';')
    p = p.rstrip(';')
    
    # We might also have trailing commas before closing braces/brackets
    m = m.replace(',}', '}').replace(',]', ']')
    p = p.replace(',}', '}').replace(',]', ']')
    
    return m == p

def analyze_diff(filename):
    current_file = None
    files = {}
    
    with open(filename, 'r', encoding='utf-16') as f:
        lines = f.readlines()
        
    for line in lines:
        if line.startswith('diff --git'):
            parts = line.strip().split(' ')
            if len(parts) >= 3:
                current_file = parts[2][2:] # remove a/
                files[current_file] = {'minus': [], 'plus': [], 'logical': False}
        elif current_file and line.startswith('-') and not line.startswith('---'):
            files[current_file]['minus'].append(line[1:].strip())
        elif current_file and line.startswith('+') and not line.startswith('+++'):
            files[current_file]['plus'].append(line[1:].strip())
            
    # Now analyze
    result = {'SAFE TO RESTORE': [], 'MUST PRESERVE': [], 'MIXED': []}
    
    for f, data in files.items():
        if f in ['src/routes/auth.tsx', 'src/routes/reset-password.tsx', 'src/routes/update-password.tsx', 'src/routeTree.gen.ts']:
            continue
            
        minus = "".join(data['minus'])
        plus = "".join(data['plus'])
        
        if is_formatting_change(minus, plus):
            result['SAFE TO RESTORE'].append(f)
        else:
            # check if it's mixed or just logical
            # This is a bit hard with this simple heuristic, so we'll mark it as MIXED/MUST PRESERVE
            # Let's print the actual differences for files that fail the formatting check
            result['MUST PRESERVE'].append(f)
            
    print("SAFE TO RESTORE:")
    for f in result['SAFE TO RESTORE']:
        print("  " + f)
        
    print("\nFILES WITH LOGICAL CHANGES (MUST PRESERVE / MIXED):")
    for f in result['MUST PRESERVE']:
        print("  " + f)

if __name__ == "__main__":
    analyze_diff('diff_output.txt')
