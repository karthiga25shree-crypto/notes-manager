
import React, { useState, useEffect } from "react";

const styles = `
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: Arial, sans-serif;
  background: #f5f6fc;
  color: #25243a;
}

header {
  background: #6958d8;
  color: white;
  text-align: center;
  padding: 30px 15px;
}

header h1 {
  font-size: 28px;
  margin-bottom: 10px;
}

.container {
  max-width: 1000px;
  margin: 35px auto;
  padding: 20px;
}

.editor {
  background: white;
  padding: 25px;
  border-radius: 12px;
  margin-bottom: 35px;
  box-shadow: 0 3px 15px #00000010;
}

h2 {
  margin-bottom: 20px;
}

input, textarea {
  width: 100%;
  padding: 13px;
  margin-bottom: 15px;
  border: 1px solid #ddd;
  border-radius: 7px;
  font-size: 15px;
  outline-color: #6958d8;
}

textarea {
  min-height: 120px;
  resize: vertical;
}

button {
  background: #6958d8;
  color: white;
  border: none;
  padding: 11px 18px;
  border-radius: 6px;
  cursor: pointer;
  margin-right: 8px;
  font-size: 14px;
}

button:hover {
  opacity: 0.85;
}

.cancel {
  background: #777;
}

.notes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
}

.note-card {
  background: white;
  padding: 20px;
  border-radius: 10px;
  border-left: 5px solid #6958d8;
  box-shadow: 0 3px 12px #00000010;
  overflow-wrap: anywhere;
}

.note-card h3 {
  margin-bottom: 12px;
  color: #333;
}

.note-card p {
  line-height: 1.6;
  white-space: pre-wrap;
  margin-bottom: 15px;
}

.note-card small {
  color: #888;
}

.actions {
  margin-top: 18px;
}

.delete {
  background: #e34b5b;
}

.search {
  margin-bottom: 20px;
}

.empty {
  text-align: center;
  padding: 30px;
  color: #888;
  background: white;
  border-radius: 10px;
}

@media(max-width: 600px) {
  .container {
    padding: 12px;
    margin: 15px auto;
  }

  header h1 {
    font-size: 23px;
  }

  .editor {
    padding: 17px;
  }
}
`;

function App() {
  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("myNotes")) || [];
    } catch {
      return [];
    }
  });

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);

  // Save notes in Local Storage
  useEffect(() => {
    localStorage.setItem("myNotes", JSON.stringify(notes));
  }, [notes]);

  // Add or Update Note
  const saveNote = () => {
    if (!title.trim() || !content.trim()) {
      alert("Please enter both title and content!");
      return;
    }

    if (editId !== null) {
      setNotes(previous =>
        previous.map(note =>
          note.id === editId
            ? { ...note, title, content }
            : note
        )
      );

      setEditId(null);
    } else {
      const newNote = {
        id: Date.now(),
        title: title.trim(),
        content: content.trim(),
        date: new Date().toLocaleDateString()
      };

      setNotes(previous => [newNote, ...previous]);
    }

    setTitle("");
    setContent("");
  };

  // Edit Note
  const editNote = (note) => {
    setTitle(note.title);
    setContent(note.content);
    setEditId(note.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Delete Note
  const deleteNote = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (confirmDelete) {
      setNotes(previous =>
        previous.filter(note => note.id !== id)
      );

      if (editId === id) {
        cancelEdit();
      }
    }
  };

  // Cancel Editing
  const cancelEdit = () => {
    setTitle("");
    setContent("");
    setEditId(null);
  };

  // Search Notes
  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(search.toLowerCase()) ||
    note.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <style>{styles}</style>

      <header>
        <h1>📝 My Notes Manager</h1>
        <p>Organize your thoughts in one place</p>
      </header>

      <div className="container">

        {/* Create and Edit Section */}
        <section className="editor">

          <h2>
            {editId !== null ? "✏️ Edit Note" : "➕ Create New Note"}
          </h2>

          <input
            type="text"
            placeholder="Enter note title..."
            value={title}
            onChange={e => setTitle(e.target.value)}
          />

          <textarea
            placeholder="Write your notes here..."
            value={content}
            onChange={e => setContent(e.target.value)}
          />

          <button onClick={saveNote}>
            {editId !== null ? "Update Note" : "Add Note"}
          </button>

          {editId !== null && (
            <button className="cancel" onClick={cancelEdit}>
              Cancel
            </button>
          )}

        </section>

        {/* Display Notes */}
        <section>

          <h2>📚 My Notes ({notes.length})</h2>

          {/* Search */}
          <input
            className="search"
            type="text"
            placeholder="🔍 Search your notes..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          {/* Notes List */}
          <div className="notes-grid">

            {filteredNotes.map(note => (
              <div className="note-card" key={note.id}>

                <h3>{note.title}</h3>

                <p>{note.content}</p>

                <small>📅 {note.date}</small>

                <div className="actions">

                  <button onClick={() => editNote(note)}>
                    ✏️ Edit
                  </button>

                  <button
                    className="delete"
                    onClick={() => deleteNote(note.id)}
                  >
                    🗑️ Delete
                  </button>

                </div>

              </div>
            ))}

          </div>

          {filteredNotes.length === 0 && (
            <div className="empty">
              {search
                ? "No matching notes found."
                : "No notes available. Create your first note!"}
            </div>
          )}

        </section>

      </div>
    </>
  );
}

export default App;
