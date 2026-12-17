import csv
import json
import re

# --- CONFIGURATION ---
INPUT_FILENAME = 'data.csv'
OUTPUT_FILENAME = 'isotopes.js'

def get_symbol(nuclide_str):
    """Extracts symbol from string like '14C' -> 'C'"""
    match = re.search(r'([A-Za-z]+)', nuclide_str)
    return match.group(1) if match else nuclide_str

def get_type(decay_mode):
    """Maps decay text to CSS class"""
    if not decay_mode:
        return 'unstable-other'
        
    mode = decay_mode.strip()
    
    if mode == 'stable':
        return 'stable'
    
    # Check explicitly for the string contents
    if 'b-' in mode: return 'unstable-beta-minus'  # Blue
    if 'b+' in mode: return 'unstable-beta-plus'   # Red
    if 'EC' in mode: return 'unstable-beta-plus'   # Electron capture is proton-rich
    if 'a' in mode:  return 'unstable-alpha'       # Yellow
    if 'SF' in mode: return 'unstable-fission'     # Spontaneous Fission
    if 'n' in mode:  return 'unstable-other'       # Neutron emission
    if 'p' in mode:  return 'unstable-other'       # Proton emission
    
    return 'unstable-other'

def get_halflife(hl_text):
    if not hl_text or hl_text == 'stable':
        return 'Stable'
    return hl_text

def convert():
    print(f"Reading {INPUT_FILENAME}...")
    
    isotopes = []
    
    try:
        # Open with encoding='utf-8-sig' to handle any potential BOM characters
        with open(INPUT_FILENAME, mode='r', encoding='utf-8-sig') as csvfile:
            # Your file uses semi-colons ';' not commas!
            reader = csv.DictReader(csvfile, delimiter=';')
            
            for row in reader:
                try:
                    # Parse numbers
                    z = int(row['Z'])
                    n = int(row['N'])
                    
                    # Skip neutrons/non-atoms
                    if z < 1: continue

                    # Clean up data
                    nuclide_str = row['Nuclide']
                    decay_mode = row['Decay mode']
                    half_life = row['Half life']

                    iso = {
                        "z": z,
                        "n": n,
                        "symbol": get_symbol(nuclide_str),
                        "a": z + n,
                        "type": get_type(decay_mode),
                        "halfLife": get_halflife(half_life),
                        "info": nuclide_str
                    }
                    isotopes.append(iso)
                    
                except (ValueError, KeyError) as e:
                    # Skip malformed lines
                    continue
                    
        # Write to JS file
        js_content = f"const isotopeData = {json.dumps(isotopes, indent=0)};"
        
        with open(OUTPUT_FILENAME, 'w', encoding='utf-8') as f:
            f.write(js_content)
            
        print(f"Success! Created {OUTPUT_FILENAME} with {len(isotopes)} isotopes.")
        
    except FileNotFoundError:
        print(f"Error: Could not find {INPUT_FILENAME}. Make sure it is in the same folder.")

if __name__ == "__main__":
    convert()