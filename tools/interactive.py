"""Bundle optional N5 activities into the existing template. No client-side loader."""
import json,re
def interactive_script(root,packed):
    src=root/'src'
    def read(name,default):
        file=src/('n5-'+name+'.json')
        return json.loads(file.read_text()) if file.exists() else default
    lines=read('interactive-lines',{})
    for ja,words in read('interactive-spacing',{}).items():
        if words.replace(' ','')!=lines[ja][0].replace(' ',''):
            raise ValueError(f'Interactive reading changed: {ja}')
        lines[ja][0]=words
    names=['interactive-art','interactive','phrase','sounds','motion','transform','rooms','situations','lessons','lesson-lab','lesson-boards','lesson-scenes','lesson-route']
    js='\n'.join(f.read_text() for n in names if (f:=src/('n5-'+n+'.js')).exists())
    # Qualify event handler calls at build time. Keep all activity names local,
    # including those also used by the legacy flashcard and grammar screens.
    names=re.findall(r'^(?:async )?function (\w+)\(',js,re.M)
    names+=['ixLines','st','say','playBtn','all','$','primary','labels','feedback','nxNames','sourceUnit','ix','paths','lines','pairs','link','record','tick','stopSound','page']
    export=','.join('get '+n+'(){return '+n+'}' for n in sorted(set(names)))
    js=re.sub(r'\b(on(?:click|input|change|keydown|pointerdown|pointerup|dragstart|drop|dragover|touchstart|touchend))="([^"]*)"',lambda m:m[1]+'="with(n5Interactive){'+m[2]+'}"',js)
    return (b'\nconst n5Interactive=((nxHalt)=>{\nconst ixLines='+packed(lines)+b',ixStrokes='+packed(read('interactive-strokes',{}))+b',ixLife='+packed(read('life',[])+read('additional-life',[]))+b';\n'+js.encode()+b'\nreturn {'+export.encode()+b'};})(stopSound);\n')
