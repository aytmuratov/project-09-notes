let notes=JSON.parse(localStorage.getItem('notes'))||[
{id:1,title:'Welcome to Notes',content:'This is your first note. Click "+ New" to create more notes!',color:'#6c5ce7',date:Date.now()},
{id:2,title:'Quick Tips',content:'- Use the color picker to change note color\n- Search notes with the search bar\n- All notes are saved locally',color:'#00b894',date:Date.now()-100000}
];
let activeNoteId=null;

function renderNotes(){
    const search=document.getElementById('searchInput').value.toLowerCase();
    const filtered=notes.filter(n=>n.title.toLowerCase().includes(search)||n.content.toLowerCase().includes(search));
    document.getElementById('noteList').innerHTML=filtered.map(n=>`
        <div class="note-item ${n.id===activeNoteId?'active':''}" onclick="selectNote(${n.id})" style="border-left-color:${n.color}">
            <h4>${n.title||'Untitled'}</h4>
            <p>${n.content.substring(0,50)||'Empty note'}</p>
        </div>`).join('');
}

function selectNote(id){
    const note=notes.find(n=>n.id===id);
    if(!note)return;
    activeNoteId=id;
    document.getElementById('noteTitle').value=note.title;
    document.getElementById('noteContent').value=note.content;
    document.getElementById('noteColor').value=note.color;
    document.getElementById('noteDate').textContent='Last edited: '+new Date(note.date).toLocaleString();
    renderNotes();
}

function createNote(){
    const note={id:Date.now(),title:'',content:'',color:'#6c5ce7',date:Date.now()};
    notes.unshift(note);saveNotes();selectNote(note.id);
}

function saveNote(){
    if(!activeNoteId)return;
    const note=notes.find(n=>n.id===activeNoteId);
    note.title=document.getElementById('noteTitle').value;
    note.content=document.getElementById('noteContent').value;
    note.color=document.getElementById('noteColor').value;
    note.date=Date.now();
    saveNotes();renderNotes();
}

function deleteNote(){
    if(!activeNoteId)return;
    notes=notes.filter(n=>n.id!==activeNoteId);
    activeNoteId=null;
    document.getElementById('noteTitle').value='';
    document.getElementById('noteContent').value='';
    document.getElementById('noteDate').textContent='No note selected';
    saveNotes();renderNotes();
}

function saveNotes(){localStorage.setItem('notes',JSON.stringify(notes))}

document.getElementById('noteColor').oninput=()=>{if(activeNoteId)saveNote()};
renderNotes();
if(notes.length>0)selectNote(notes[0].id);
