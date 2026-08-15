import os
def save(path, text):
    d = os.path.dirname(path)
    if d: os.makedirs(d, exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f: f.write(text)
    print('Saved:', path)
