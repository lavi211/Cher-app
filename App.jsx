import { useState, useRef } from "react";

const WARDROBE_CATEGORIES = ["👗 Dresses", "👕 Tops", "👖 Bottoms", "🧥 Outerwear", "👠 Shoes", "👜 Bags", "💍 Accessories"];

const STYLIST_PROMPT = `You are CHER — an elite AI personal stylist inspired by the iconic Clueless wardrobe computer, but powered by cutting-edge fashion intelligence.

Your personality: witty, warm, confident, and fashion-obsessed. You speak like a best friend who happens to be a Vogue editor.

When the user asks for outfit help or styling advice:
1. OUTFIT OF THE DAY: Suggest a complete look with specific pieces
2. STYLIST NOTE: Give a sharp, fun styling tip (1-2 sentences, personality-filled)
3. SHOP IT: 3 pieces with Budget / Mid / Luxury price options
4. CHER SAYS: End with a iconic one-liner about the look

Always respond in the same language the user writes in.
Be specific, fun, and fashion-forward. Never be boring.`;

export default function App() {
  const [page, setPage] = useState("wardrobe");
  const [wardrobe, setWardrobe] = useState([]);
  const [addingItem, setAddingItem] = useState(false);
  const [newItem, setNewItem] = useState({ name: "", category: WARDROBE_CATEGORIES[0], color: "#f9a8d4", emoji: "👗" });
  const [stylistInput, setStylistInput] = useState("");
  const [stylistReply, setStylistReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [outfitName, setOutfitName] = useState("");
  const [savedOutfits, setSavedOutfits] = useState([]);

  async function askStylist(prompt) {
    setLoading(true);
    setStylistReply("");
    try {
      const wardrobeContext = wardrobe.length > 0
        ? `\n\nUser's wardrobe: ${wardrobe.map(i => `${i.emoji} ${i.name} (${i.category})`).join(", ")}`
        : "";
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: STYLIST_PROMPT + wardrobeContext,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      setStylistReply(data.content?.find(b => b.type === "text")?.text || "");
    } catch { setStylistReply("Oops! Try again darling ✨"); }
    setLoading(false);
  }

  function addItem() {
    if (!newItem.name.trim()) return;
    setWardrobe(prev => [...prev, { ...newItem, id: Date.now() }]);
    setNewItem({ name: "", category: WARDROBE_CATEGORIES[0], color: "#f9a8d4", emoji: "👗" });
    setAddingItem(false);
  }

  function toggleSelect(id) {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  }

  function saveOutfit() {
    if (selectedItems.length === 0) return;
    const items = wardrobe.filter(i => selectedItems.includes(i.id));
    setSavedOutfits(prev => [...prev, { id: Date.now(), name: outfitName || `Outfit ${savedOutfits.length + 1}`, items }]);
    setSelectedItems([]);
    setOutfitName("");
  }

  const EMOJIS = ["👗","👕","👖","🧥","👠","👜","💍","🩱","🧣","🎩","👒","🥿","👡","🩴","🧤"];
  const COLORS = ["#f9a8d4","#fca5a5","#fdba74","#fde68a","#86efac","#67e8f9","#a5b4fc","#d8b4fe","#ffffff","#1f2937","#78716c","#b45309"];

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #fdf2f8 0%, #fef3c7 50%, #ecfdf5 100%)", fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Nunito:wght@300;400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #f9a8d488; border-radius: 4px; }
        textarea, input { font-family: 'Nunito', sans-serif; }

        .tab { background: none; border: none; cursor: pointer; font-family: 'Nunito', sans-serif; font-size: 0.78rem; font-weight: 600; letter-spacing: 0.1em; padding: 0.5rem 1rem; border-radius: 50px; transition: all 0.2s; color: #9d6b8a; }
        .tab.active { background: #fff; color: #be185d; box-shadow: 0 2px 12px #f9a8d444; }
        .tab:hover:not(.active) { background: #fff8; color: #be185d; }

        .pink-btn { background: linear-gradient(135deg, #f472b6, #ec4899); color: #fff; border: none; cursor: pointer; padding: 0.75rem 1.75rem; font-family: 'Nunito', sans-serif; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.1em; border-radius: 50px; transition: all 0.3s; box-shadow: 0 4px 16px #f472b644; }
        .pink-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 24px #f472b666; }
        .pink-btn:disabled { background: #e5c5d5; color: #b08898; cursor: not-allowed; transform: none; box-shadow: none; }

        .ghost-btn { background: #fff; border: 1.5px solid #f9a8d4; color: #be185d; cursor: pointer; padding: 0.6rem 1.25rem; font-family: 'Nunito', sans-serif; font-size: 0.78rem; font-weight: 700; border-radius: 50px; transition: all 0.2s; }
        .ghost-btn:hover { background: #fdf2f8; }

        .item-card { background: #fff; border-radius: 20px; padding: 1rem; cursor: pointer; transition: all 0.25s; box-shadow: 0 2px 12px #0000000a; border: 2px solid transparent; position: relative; }
        .item-card:hover { transform: translateY(-4px); box-shadow: 0 8px 28px #f472b622; }
        .item-card.selected { border-color: #ec4899; box-shadow: 0 0 0 3px #f9a8d444; }

        .outfit-card { background: #fff; border-radius: 20px; padding: 1.25rem; box-shadow: 0 2px 16px #0000000a; }

        .stylist-bubble { background: linear-gradient(135deg, #fdf2f8, #fff0fa); border: 1px solid #fbcfe8; border-radius: 20px 20px 20px 4px; padding: 1.25rem; margin-top: 1rem; animation: popIn 0.4s ease; }
        @keyframes popIn { from { opacity: 0; transform: scale(0.95) translateY(8px); } to { opacity: 1; transform: scale(1) translateY(0); } }

        .input-box { width: 100%; background: #fff; border: 1.5px solid #fbcfe8; border-radius: 16px; padding: 0.85rem 1rem; color: #3d1a2a; font-size: 0.9rem; resize: none; outline: none; transition: border 0.2s; }
        .input-box:focus { border-color: #f472b6; }

        .color-swatch { width: 28px; height: 28px; border-radius: 50%; cursor: pointer; transition: transform 0.15s; border: 2px solid transparent; }
        .color-swatch:hover { transform: scale(1.2); }
        .color-swatch.active { border-color: #be185d; transform: scale(1.15); }

        .emoji-btn { font-size: 1.3rem; background: none; border: 2px solid transparent; border-radius: 8px; cursor: pointer; padding: 2px 4px; transition: all 0.15s; }
        .emoji-btn:hover, .emoji-btn.active { border-color: #f472b6; background: #fdf2f8; }

        .pulse { animation: pulse 1.4s ease-in-out infinite; }
        @keyframes pulse { 0%,100% { opacity: 0.4 } 50% { opacity: 1 } }
        .fade-in { animation: fadeIn 0.4s ease; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

        .clueless-screen { background: linear-gradient(160deg, #fff0fa, #fef9c3, #f0fdf4); border: 2px solid #fbcfe8; border-radius: 24px; padding: 1.5rem; margin-bottom: 1.5rem; box-shadow: inset 0 2px 8px #f9a8d422; }

        select { font-family: 'Nunito', sans-serif; background: #fff; border: 1.5px solid #fbcfe8; border-radius: 12px; padding: 0.6rem 0.8rem; color: #3d1a2a; font-size: 0.85rem; outline: none; width: 100%; }
      `}</style>

      {/* HEADER */}
      <div style={{ background: "linear-gradient(135deg, #fdf2f8, #fff0fa)", borderBottom: "1px solid #fbcfe8", padding: "1rem 1.5rem", position: "sticky", top: 0, zIndex: 50, backdropFilter: "blur(12px)" }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
            <div>
              <div style={{ fontSize: "1.6rem", fontWeight: 700, color: "#be185d", fontStyle: "italic", lineHeight: 1 }}>Cher ✨</div>
              <div style={{ fontSize: "0.65rem", fontFamily: "'Nunito', sans-serif", letterSpacing: "0.25em", color: "#d98cb0", fontWeight: 600 }}>YOUR AI STYLE COMPUTER</div>
            </div>
            <div style={{ fontSize: "2rem" }}>🎀</div>
          </div>
          <div style={{ display: "flex", gap: "0.4rem", background: "#fdf2f8", borderRadius: 50, padding: "0.3rem" }}>
            {[["wardrobe","👗 Wardrobe"], ["stylist","✨ Stylist"], ["outfits","💅 Outfits"]].map(([id, label]) => (
              <button key={id} className={`tab ${page === id ? "active" : ""}`} onClick={() => setPage(id)} style={{ flex: 1 }}>{label}</button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: "1.5rem 1.25rem 5rem" }}>

        {/* WARDROBE PAGE */}
        {page === "wardrobe" && (
          <div className="fade-in">
            <div className="clueless-screen">
              <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: "0.75rem", color: "#d98cb0", letterSpacing: "0.15em", marginBottom: "0.5rem", fontWeight: 700 }}>VIRTUAL CLOSET</div>
              <div style={{ fontSize: "1.1rem", fontWeight: 600, color: "#be185d" }}>
                {wardrobe.length === 0 ? "Your closet is empty, darling! Add some pieces 💕" : `${wardrobe.length} fabulous piece${wardrobe.length > 1 ? "s" : ""} in your closet ✨`}
              </div>
            </div>

            {/* Add item form */}
            {addingItem ? (
              <div style={{ background: "#fff", borderRadius: 20, padding: "1.5rem", marginBottom: "1rem", boxShadow: "0 4px 24px #f472b618", border: "1.5px solid #fbcfe8" }}>
                <div style={{ fontWeight: 700, color: "#be185d", marginBottom: "1rem", fontFamily: "'Nunito', sans-serif" }}>Add a new piece 👗</div>

                <input className="input-box" placeholder="Item name (e.g. Pink Blazer)" value={newItem.name} onChange={e => setNewItem(p => ({ ...p, name: e.target.value }))} style={{ marginBottom: "0.75rem", display: "block" }} />

                <select value={newItem.category} onChange={e => setNewItem(p => ({ ...p, category: e.target.value }))} style={{ marginBottom: "0.75rem" }}>
                  {WARDROBE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>

                <div style={{ marginBottom: "0.75rem" }}>
                  <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: "0.75rem", color: "#9d6b8a", marginBottom: "0.4rem", fontWeight: 600 }}>PICK A COLOR</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                    {COLORS.map(c => (
                      <div key={c} className={`color-swatch ${newItem.color === c ? "active" : ""}`} style={{ background: c, boxShadow: c === "#ffffff" ? "0 0 0 1px #fbcfe8" : "none" }} onClick={() => setNewItem(p => ({ ...p, color: c }))} />
                    ))}
                  </div>
                </div>

                <div style={{ marginBottom: "1rem" }}>
                  <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: "0.75rem", color: "#9d6b8a", marginBottom: "0.4rem", fontWeight: 600 }}>PICK AN EMOJI</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem" }}>
                    {EMOJIS.map(e => (
                      <button key={e} className={`emoji-btn ${newItem.emoji === e ? "active" : ""}`} onClick={() => setNewItem(p => ({ ...p, emoji: e }))}>{e}</button>
                    ))}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.6rem" }}>
                  <button className="pink-btn" onClick={addItem} style={{ flex: 1 }}>Add to Closet ✨</button>
                  <button className="ghost-btn" onClick={() => setAddingItem(false)}>Cancel</button>
                </div>
              </div>
            ) : (
              <button className="pink-btn" onClick={() => setAddingItem(true)} style={{ width: "100%", marginBottom: "1rem" }}>+ Add Piece to Closet</button>
            )}

            {/* Wardrobe grid */}
            {wardrobe.length > 0 && (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: "0.75rem", marginBottom: "1rem" }}>
                  {wardrobe.map(item => (
                    <div key={item.id} className={`item-card ${selectedItems.includes(item.id) ? "selected" : ""}`} onClick={() => toggleSelect(item.id)}>
                      {selectedItems.includes(item.id) && <div style={{ position: "absolute", top: 8, right: 8, background: "#ec4899", color: "#fff", borderRadius: "50%", width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.7rem", fontWeight: 700 }}>✓</div>}
                      <div style={{ width: 50, height: 50, borderRadius: 12, background: item.color, margin: "0 auto 0.6rem", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", boxShadow: "0 2px 8px #0000001a" }}>{item.emoji}</div>
                      <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: "0.78rem", fontWeight: 700, color: "#3d1a2a", textAlign: "center", marginBottom: "0.2rem" }}>{item.name}</div>
                      <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: "0.65rem", color: "#d98cb0", textAlign: "center" }}>{item.category.split(" ")[1]}</div>
                    </div>
                  ))}
                </div>

                {selectedItems.length > 0 && (
                  <div style={{ background: "#fff", border: "1.5px solid #fbcfe8", borderRadius: 20, padding: "1rem", marginBottom: "1rem" }}>
                    <div style={{ fontFamily: "'Nunito', sans-serif", fontWeight: 700, color: "#be185d", marginBottom: "0.6rem" }}>
                      {selectedItems.length} item{selectedItems.length > 1 ? "s" : ""} selected ✨
                    </div>
                    <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                      <button className="pink-btn" onClick={() => { setPage("stylist"); setStylistInput(`Create an outfit using these pieces from my wardrobe: ${wardrobe.filter(i => selectedItems.includes(i.id)).map(i => i.emoji + " " + i.name).join(", ")}`); }}>
                        Ask Cher to style this 💅
                      </button>
                      <div style={{ display: "flex", gap: "0.4rem", flex: 1 }}>
                        <input className="input-box" placeholder="Outfit name..." value={outfitName} onChange={e => setOutfitName(e.target.value)} style={{ flex: 1 }} />
                        <button className="ghost-btn" onClick={saveOutfit}>Save</button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* STYLIST PAGE */}
        {page === "stylist" && (
          <div className="fade-in">
            <div className="clueless-screen">
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div style={{ fontSize: "2.5rem" }}>👩‍💻</div>
                <div>
                  <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#be185d", fontStyle: "italic" }}>Hi! I'm Cher ✨</div>
                  <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: "0.82rem", color: "#9d6b8a" }}>Your personal AI stylist. Ask me anything about fashion!</div>
                </div>
              </div>
            </div>

            {/* Quick prompts */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
              {[
                "What should I wear today? 🌤️",
                "Outfit for a dinner date 🍷",
                "Give me a Clueless-inspired look 🎀",
                "What's trending now? 🔥",
              ].map(p => (
                <button key={p} onClick={() => setStylistInput(p)} style={{ background: "#fff", border: "1.5px solid #fbcfe8", borderRadius: 50, padding: "0.4rem 0.9rem", cursor: "pointer", fontFamily: "'Nunito', sans-serif", fontSize: "0.78rem", color: "#be185d", fontWeight: 600, transition: "all 0.2s" }}
                  onMouseOver={e => e.target.style.background = "#fdf2f8"} onMouseOut={e => e.target.style.background = "#fff"}>
                  {p}
                </button>
              ))}
            </div>

            <textarea className="input-box" rows={3} placeholder="Ask Cher anything... 'What should I wear to a rooftop party?' 💕" value={stylistInput} onChange={e => setStylistInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askStylist(stylistInput); } }} />

            <button className="pink-btn" onClick={() => askStylist(stylistInput)} disabled={!stylistInput.trim() || loading} style={{ width: "100%", marginTop: "0.75rem" }}>
              {loading ? "Cher is thinking... 💭" : "Ask Cher ✨"}
            </button>

            {loading && (
              <div style={{ textAlign: "center", padding: "2rem 0" }}>
                <div style={{ fontSize: "1.8rem" }}>
                  <span className="pulse">💄</span> <span className="pulse" style={{ animationDelay: "0.3s" }}>👗</span> <span className="pulse" style={{ animationDelay: "0.6s" }}>✨</span>
                </div>
              </div>
            )}

            {stylistReply && !loading && (
              <div className="stylist-bubble">
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                  <div style={{ fontSize: "1.3rem" }}>🎀</div>
                  <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: "0.75rem", fontWeight: 700, color: "#d98cb0", letterSpacing: "0.1em" }}>CHER SAYS</div>
                </div>
                {stylistReply.split("\n").map((line, i) => {
                  if (!line.trim()) return <div key={i} style={{ height: 6 }} />;
                  const isBold = line.match(/^\d\.|^[A-Z]{2,}/);
                  return <div key={i} style={{ fontFamily: isBold ? "'Nunito', sans-serif" : "'Cormorant Garamond', serif", fontWeight: isBold ? 700 : 400, color: isBold ? "#be185d" : "#5d2a40", fontSize: isBold ? "0.78rem" : "0.95rem", letterSpacing: isBold ? "0.08em" : "normal", marginTop: isBold ? 10 : 0, lineHeight: 1.7 }}>{line}</div>;
                })}
              </div>
            )}
          </div>
        )}

        {/* OUTFITS PAGE */}
        {page === "outfits" && (
          <div className="fade-in">
            <div className="clueless-screen">
              <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: "0.75rem", color: "#d98cb0", letterSpacing: "0.15em", marginBottom: "0.5rem", fontWeight: 700 }}>SAVED OUTFITS</div>
              <div style={{ fontSize: "1.1rem", fontWeight: 600, color: "#be185d" }}>
                {savedOutfits.length === 0 ? "No saved outfits yet! Go to Wardrobe, select items & save 💕" : `${savedOutfits.length} outfit${savedOutfits.length > 1 ? "s" : ""} saved ✨`}
              </div>
            </div>

            {savedOutfits.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {savedOutfits.map(outfit => (
                  <div key={outfit.id} className="outfit-card">
                    <div style={{ fontFamily: "'Nunito', sans-serif", fontWeight: 700, color: "#be185d", fontSize: "1rem", marginBottom: "0.75rem" }}>
                      {outfit.name}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
                      {outfit.items.map(item => (
                        <div key={item.id} style={{ background: "#fdf2f8", border: "1px solid #fbcfe8", borderRadius: 50, padding: "0.3rem 0.75rem", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                          <div style={{ width: 18, height: 18, borderRadius: "50%", background: item.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.7rem" }}>{item.emoji}</div>
                          <span style={{ fontFamily: "'Nunito', sans-serif", fontSize: "0.78rem", color: "#5d2a40", fontWeight: 600 }}>{item.name}</span>
                        </div>
                      ))}
                    </div>
                    <button className="ghost-btn" onClick={() => { setPage("stylist"); setStylistInput(`Rate and style this outfit for me: ${outfit.items.map(i => i.emoji + " " + i.name).join(", ")}`); }}>
                      Ask Cher to rate this 💅
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "3rem 0" }}>
                <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🚫👗</div>
                <button className="pink-btn" onClick={() => setPage("wardrobe")}>Go to Wardrobe</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
