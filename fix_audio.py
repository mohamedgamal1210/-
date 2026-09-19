import sys

with open('src/App.tsx', 'r') as f:
    lines = f.readlines()

start_idx = next((i for i, l in enumerate(lines) if 'Floating Mini Audio' in l), -1)
end_idx = next((i for i, l in enumerate(lines) if 'Missing Audio Banner' in l), -1)

if start_idx != -1 and end_idx != -1:
    new_lines = lines[:start_idx] + [
        "      {/* Standalone Floating Play Button */}\n",
        "      {activeView === \"viewer\" && currentHadith?.videoId && (\n",
        "        <button \n",
        "          onClick={togglePlay}\n",
        "          className=\"fixed bottom-6 start-6 z-40 w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_8px_30px_rgb(0,0,0,0.4)] flex items-center justify-center transition-all duration-300 active:scale-90 border-[3px] border-emerald-400/30 cursor-pointer\"\n",
        "        >\n",
        "          {isPlaying ? <Pause className=\"w-6 h-6 fill-current\" /> : <Play className=\"w-6 h-6 fill-current ml-1\" />}\n",
        "        </button>\n",
        "      )}\n",
        "\n"
    ] + lines[end_idx:]
    
    with open('src/App.tsx', 'w') as f:
        f.writelines(new_lines)
    print(f"Replaced lines {start_idx} to {end_idx}")
else:
    print("Could not find boundaries")
