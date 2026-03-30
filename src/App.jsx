import { useState, useRef, useEffect, useMemo } from "react";
import { motion, useMotionValue, useSpring, useTransform, useScroll, AnimatePresence } from "framer-motion";
import { Terminal, Search, Link } from "lucide-react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";

// --- Default Data ---
const DEFAULT_MARKDOWN_DATA = [
  { id: "d1", heading: "Auto-Sync", category: "Core", content: "## Auto-Sync\n\nAutomatically pull updates from your repository and seamlessly deploy them without touching a single configuration file. Our AI synchronizer runs immediately every time code is pushed." },
  { id: "d2", heading: "Liquid UI", category: "Design", content: "## Liquid UI\n\nRender markdown and components with interactive previews that feel like a native extension of your underlying design system. Everything is styled seamlessly out-of-the-box." },
  { id: "d3", heading: "Semantic Searching", category: "Discovery", content: "## AI Semantic Search\n\nSurface exact functions, types, and logic instantly using a context-aware semantic search embedded into the very fabric of the landing page document flow." }
];

// --- Components ---

// Navbar
const Navbar = ({ onConnectClick, repoUrl }) => (
  <nav className="flex items-center justify-between py-6 px-10 border-b border-white/5 backdrop-blur-md sticky top-0 z-50 relative">
    <div className="flex items-center space-x-2">
      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
        <div className="w-4 h-4 bg-white rounded-full"></div>
      </div>
      <span className="text-xl font-semibold tracking-tight text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">Ghost Docs</span>
    </div>
    <div className="hidden md:flex items-center justify-end w-[50%]">
      <button 
        onClick={onConnectClick}
        className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-full border border-white/10 transition-all duration-300 backdrop-blur-md hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] whitespace-nowrap overflow-hidden text-ellipsis max-w-full"
      >
        <Terminal size={16} className="shrink-0" />
        <span className="truncate">{repoUrl ? `Connected: ${repoUrl}` : "Connect GitHub"}</span>
      </button>
    </div>
  </nav>
);

// Anti-Gravity Orb Spinner
const AntiGravityOrb = () => (
  <div className="flex flex-col items-center justify-center space-y-8 z-50">
    <div className="relative flex justify-center items-center w-32 h-32">
      <motion.div
        animate={{ scale: [1, 1.3, 1], rotate: [0, 360], filter: ["hue-rotate(0deg)", "hue-rotate(90deg)", "hue-rotate(0deg)"] }}
        transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
        className="absolute w-28 h-28 rounded-full bg-gradient-to-br from-[#00f3ff] to-purple-600 blur-2xl opacity-70"
      />
      <motion.div
        animate={{ y: [-15, 15, -15], rotateX: [0, 20, 0] }}
        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        className="relative z-10 w-20 h-20 rounded-full bg-gradient-to-br from-white/90 to-white/10 backdrop-blur-3xl shadow-[0_0_80px_rgba(0,243,255,1)] border border-white/60 border-t-white/90"
      />
    </div>
    <p className="text-[#00f3ff] font-light tracking-widest text-sm animate-pulse drop-shadow-[0_0_10px_rgba(0,243,255,0.8)]">
      SCANNING REPOSITORY...
    </p>
  </div>
);

// Connect Modal
const ConnectModal = ({ isConnecting, setIsConnecting, onConnect, isLoading }) => {
  const [url, setUrl] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (url.trim()) onConnect(url);
  };

  return (
    <AnimatePresence>
      {isConnecting && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center backdrop-blur-2xl bg-black/60 p-4"
        >
          {isLoading ? (
            <AntiGravityOrb />
          ) : (
            <motion.form
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              onSubmit={handleSubmit}
              className="w-full max-w-lg bg-black/80 border border-white/20 p-8 rounded-3xl shadow-2xl backdrop-blur-3xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#00f3ff]/10 blur-3xl rounded-full pointer-events-none -mr-32 -mt-32"></div>
              
              <div className="relative z-10">
                <h2 className="text-3xl font-medium mb-3 text-white flex items-center"><Link className="mr-3" /> GitHub Integration</h2>
                <p className="text-white/50 mb-8 font-light text-sm">Enter a public repository URL or "owner/repo" to synchronize its README document instantly.</p>
                
                <div className="relative mb-8">
                  <input
                    type="text"
                    autoFocus
                    placeholder="e.g. sveltejs/svelte"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white placeholder-white/30 outline-none focus:border-[#00f3ff]/60 focus:bg-white/10 focus:shadow-[0_0_30px_rgba(0,243,255,0.15)] transition-all font-light"
                  />
                </div>

                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => setIsConnecting(false)}
                    className="px-6 py-3 rounded-xl border border-white/10 text-white/70 hover:bg-white/10 transition-all font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-[#00f3ff]/10 border border-[#00f3ff]/40 text-[#00f3ff] hover:bg-[#00f3ff]/20 hover:shadow-[0_0_30px_rgba(0,243,255,0.3)] hover:scale-105 transition-all font-medium"
                  >
                    Synchronize
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Anti-Gravity Search Bar
const SearchBar = ({ isFocused, setIsFocused, searchQuery, setSearchQuery, filteredResults }) => {
  const inputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsFocused(true);
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsFocused]);

  return (
    <motion.div
      animate={{ y: isFocused ? 0 : [0, -10, 0] }}
      transition={{ repeat: isFocused ? 0 : Infinity, duration: 4, ease: "easeInOut" }}
      className="relative z-50 w-full max-w-lg mx-auto mt-12 group"
    >
      <div className={`absolute inset-0 rounded-full blur-xl transition-all duration-500 ${isFocused ? 'bg-[#00f3ff]/20' : 'bg-white/5 group-hover:bg-white/20'}`}></div>
      <div className={`relative flex items-center bg-black/40 border rounded-full px-6 py-4 backdrop-blur-xl shadow-2xl transition-all duration-300 ${isFocused ? 'border-[#00f3ff]/50 shadow-[0_0_40px_rgba(0,243,255,0.2)] bg-black/60' : 'border-white/10 group-hover:border-white/30 group-hover:shadow-[0_0_30px_rgba(255,255,255,0.15)]'}`}>
        <Search className={`${isFocused ? 'text-[#00f3ff]' : 'text-white/40 group-hover:text-white/70'} mr-4 transition-colors duration-300`} size={20} />
        <input 
          ref={inputRef}
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="Live Search documentation headings..." 
          className="bg-transparent border-none outline-none w-full text-white placeholder-white/40 text-lg font-light"
        />
        <div className={`flex items-center justify-center text-xs px-2 py-1 rounded-md border ml-4 transition-colors duration-300 ${isFocused ? 'bg-[#00f3ff]/10 text-[#00f3ff] border-[#00f3ff]/30' : 'bg-white/10 text-white/60 border-white/5'}`}>
          Ctrl K
        </div>
      </div>

      {/* Results Overlay */}
      <AnimatePresence>
        {isFocused && searchQuery && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            className="absolute top-full left-0 right-0 mt-4 bg-black/80 border border-white/20 rounded-2xl p-2 backdrop-blur-2xl shadow-2xl overflow-hidden text-left"
          >
            {filteredResults.length > 0 ? (
              <ul className="max-h-80 overflow-y-auto custom-scrollbar">
                {filteredResults.map((doc, idx) => (
                  <li 
                    key={idx} 
                    onClick={() => {
                      setIsFocused(false);
                      const element = document.getElementById(`card-${doc.id}`);
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }
                    }}
                    className="p-3 hover:bg-white/10 rounded-xl cursor-pointer transition-colors border border-transparent hover:border-white/10 group/item"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-white font-medium group-hover/item:text-[#00f3ff] transition-colors truncate max-w-[70%]">{doc.heading || "Section"}</span>
                      <span className="text-[10px] uppercase tracking-wider text-white/40 bg-white/5 px-2 py-0.5 rounded-full whitespace-nowrap">{doc.category || "Documentation"}</span>
                    </div>
                    <p className="text-sm text-white/40 line-clamp-2 leading-relaxed">{doc.content.substring(0, 150)}...</p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-6 text-center text-white/50 text-sm font-light">
                No matching sections found for "{searchQuery}"
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Markdown Ghost Card
const GhostCard = ({ section, index }) => {
  const cardRef = useRef(null);
  
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 150, mass: 0.5 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(springY, [-100, 100], [2, -2]); 
  const rotateY = useTransform(springX, [-100, 100], [-2, 2]);
  const translateX = useTransform(springX, [-100, 100], [-3, 3]);
  const translateY = useTransform(springY, [-100, 100], [-3, 3]);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const durations = [6, 7, 8, 7.5, 6.5, 5.5, 8.5];
  const delay = ((index || 0) % 6) * 0.2;

  // Split the layered layout and the anti-gravity transform cleanly
  return (
    <motion.div
      layout
      id={`card-${section.id}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ layout: { type: "spring", stiffness: 300, damping: 30 } }}
      className="relative break-inside-avoid mb-8 w-full"
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={{ y: [0, -10, 0] }}
        transition={{ 
          y: { repeat: Infinity, duration: durations[(index || 0) % durations.length], ease: "easeInOut", delay: delay }
        }}
        style={{ rotateX, rotateY, x: translateX, y: translateY }}
        className="h-full bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md transition-all duration-300 hover:bg-white/10 hover:border-white/30 hover:shadow-[0_0_40px_rgba(255,255,255,0.08)] group overflow-hidden text-left relative"
      >
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" style={{
          background: "radial-gradient(circle at 50% 0%, rgba(255,255,255,0.12) 0%, transparent 60%)"
        }} />
        
        <div className="relative z-10 
          prose prose-invert max-w-none 
          prose-headings:text-white prose-headings:font-medium prose-headings:tracking-tight 
          prose-h1:text-2xl prose-h1:border-b prose-h1:border-white/10 prose-h1:pb-3 prose-h1:mb-4
          prose-h2:text-xl prose-h2:mb-3 prose-h2:mt-6
          prose-h3:text-lg prose-h3:text-white/80
          prose-p:text-white/60 prose-p:font-light prose-p:leading-relaxed prose-p:text-sm prose-p:mb-4
          prose-a:text-[#00f3ff] prose-a:no-underline hover:prose-a:underline
          prose-code:bg-white/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:text-[#00f3ff] prose-code:text-xs prose-code:font-mono prose-code:before:content-none prose-code:after:content-none
          prose-pre:bg-black/60 prose-pre:border prose-pre:border-white/10 prose-pre:p-4 prose-pre:rounded-xl prose-pre:overflow-x-auto
          prose-ul:list-disc prose-ul:pl-5 prose-ul:text-white/60 prose-ul:text-sm
          prose-ol:list-decimal prose-ol:pl-5 prose-ol:text-white/60 prose-ol:text-sm
          prose-li:mb-1
          prose-blockquote:border-l-2 prose-blockquote:border-[#00f3ff]/50 prose-blockquote:pl-4 prose-blockquote:py-1 prose-blockquote:italic prose-blockquote:text-white/50 prose-blockquote:bg-white/5 prose-blockquote:rounded-r-lg"
        >
          <ReactMarkdown rehypePlugins={[rehypeRaw]}>
            {section.content}
          </ReactMarkdown>
        </div>
      </motion.div>
    </motion.div>
  );
};

// Main App component
function App() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const containerRef = useRef(null);

  // Functional MVP States
  const [searchQuery, setSearchQuery] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [markdownData, setMarkdownData] = useState(DEFAULT_MARKDOWN_DATA);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Global Filter Logic for Main Layout
  const filteredResults = useMemo(() => {
    return searchQuery
      ? markdownData.filter(doc => (doc.heading && doc.heading.toLowerCase().includes(searchQuery.toLowerCase())) || doc.content.toLowerCase().includes(searchQuery.toLowerCase()))
      : markdownData;
  }, [markdownData, searchQuery]);

  // Parse Raw Markdown into an array of sections (max 12)
  const parseMarkdownToGhostCards = (rawMarkdown) => {
    const regex = /(^#{1,6}\s+.+)/gm;
    const parts = rawMarkdown.split(regex);
    const sections = [];

    // Everything before the first heading
    let currentContent = parts[0]?.trim();
    if (currentContent) {
      sections.push({ id: 0, heading: "Overview", category: "General", content: currentContent });
    }

    // Process heading-content pairs
    for (let i = 1; i < parts.length; i += 2) {
      const headingLine = parts[i].trim();
      const headingText = headingLine.replace(/^#+\s*/, '');
      const contentText = (parts[i+1] || "").trim();
      
      if (headingText || contentText) {
        sections.push({ 
          id: i, 
          heading: headingText, 
          category: "Section",
          // Render the heading again inside the card content for full markdown styling
          content: `${headingLine}\n\n${contentText}` 
        });
      }
    }
    
    return sections.slice(0, 12);
  };

  const fetchGithubReadme = async (urlStr) => {
    setIsLoading(true);
    try {
      let ownerRepo = urlStr;
      if (ownerRepo.includes("github.com/")) {
        const parts = ownerRepo.split("github.com/")[1].split("/");
        ownerRepo = `${parts[0]}/${parts[1]}`;
      }

      console.log(`Fetching from https://api.github.com/repos/${ownerRepo}/readme`);
      const res = await fetch(`https://api.github.com/repos/${ownerRepo}/readme`);
      if (!res.ok) throw new Error("Repository or README not found");
      const json = await res.json();
      
      let decoded = "";
      if (json.encoding === "base64") {
        decoded = decodeURIComponent(escape(window.atob(json.content)));
      } else {
        decoded = json.content;
      }

      const extractedSections = parseMarkdownToGhostCards(decoded);
      if (extractedSections.length > 0) {
        setMarkdownData(extractedSections);
        setRepoUrl(ownerRepo);
        localStorage.setItem("ghostDocsRepo", ownerRepo);
        setIsConnecting(false);
      } else {
        throw new Error("README appears empty.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to connect: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // On Load, check localStorage
  useEffect(() => {
    const savedRepo = localStorage.getItem("ghostDocsRepo");
    if (savedRepo) {
      fetchGithubReadme(savedRepo);
    }
  }, []);

  // Update Dynamic Document Title Metadata
  useEffect(() => {
    if (repoUrl) {
      document.title = `Ghost Docs | ${repoUrl.split("/").pop()}`;
    } else {
      document.title = "Ghost Docs";
    }
  }, [repoUrl]);

  useEffect(() => {
    const handleGlobalMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleGlobalMouseMove);
    return () => window.removeEventListener("mousemove", handleGlobalMouseMove);
  }, []);

  const { scrollY } = useScroll();
  const yParallax = useTransform(scrollY, [0, 1000], [0, -150]);
  const opacityParallax = useTransform(scrollY, [0, 500], [1, 0.5]);

  return (
    <div 
      className="min-h-screen bg-[#050505] text-white selection:bg-[#00f3ff]/30 relative"
      ref={containerRef}
    >
      <ConnectModal 
        isConnecting={isConnecting} 
        setIsConnecting={setIsConnecting} 
        onConnect={fetchGithubReadme} 
        isLoading={isLoading} 
      />

      <AnimatePresence>
        {isSearchFocused && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 backdrop-blur-md bg-black/60 pointer-events-auto"
            onClick={() => setIsSearchFocused(false)}
          />
        )}
      </AnimatePresence>

      <div 
        className="fixed inset-0 pointer-events-none transition-opacity duration-300 z-0" 
        style={{
          background: `radial-gradient(circle 800px at ${mousePosition.x}px ${mousePosition.y}px, rgba(255,255,255,0.03), transparent 80%)`,
        }}
      />
      
      <Navbar onConnectClick={() => setIsConnecting(true)} repoUrl={repoUrl} />

      <main className="pt-24 pb-32 px-6 flex flex-col items-center justify-center w-full min-h-[90vh]">
        <div className="max-w-4xl mx-auto text-center w-full">
          <motion.div
            style={{ y: yParallax, opacity: opacityParallax }}
            className="relative z-30"
          >
            {/* The Header Animation responds exclusively to key repainted via repoUrl! */}
            <motion.div
              key={repoUrl || "default-hero"}
              initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-4 bg-clip-text text-transparent bg-gradient-to-b from-white via-white/80 to-white/30 drop-shadow-[0_0_40px_rgba(255,255,255,0.2)]">
                {repoUrl ? repoUrl.split("/")[1] : "Docs that write themselves"}
              </h1>
              {repoUrl && (
                <p className="text-[#00f3ff] text-xl font-mono tracking-wider mb-6 opacity-80">{repoUrl}</p>
              )}
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.4, ease: "easeOut" }}
            >
              <p className="text-xl text-white/50 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
                Experience the weightless minimalist documentation platform. AI synchronizes, organizes, and designs your API docs with liquid transitions and zero configuration.
              </p>
            </motion.div>
          </motion.div>

          {/* Search Component passes global parameters explicitly */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6 }}
            style={{ y: yParallax, opacity: opacityParallax }}
            className="relative z-50 w-full"
          >
            <SearchBar 
              isFocused={isSearchFocused} 
              setIsFocused={setIsSearchFocused} 
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              filteredResults={filteredResults}
            />
          </motion.div>
        </div>

        {/* Global Layout Context and Render Nodes */}
        <motion.div 
          style={{ y: yParallax, opacity: opacityParallax }}
          className="w-full max-w-7xl mx-auto mt-32 relative perspective-[1000px] z-30"
        >
          <motion.div 
            layout
            className="columns-1 md:columns-2 lg:columns-3 gap-8"
          >
            <AnimatePresence>
              {filteredResults.length > 0 ? (
                filteredResults.map((section, idx) => (
                  <GhostCard 
                    key={`card-${section.id}`}
                    index={idx}
                    section={section}
                  />
                ))
              ) : (
                <motion.div
                  key="empty-state"
                  initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(5px)" }}
                  className="w-full text-center mt-20"
                  style={{ columnSpan: "all" }}
                >
                  <p className="text-xl font-light text-white/30 tracking-widest uppercase">
                    No matching documentation found in this repository.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </main>
      
      {/* Decorative Bottom Gradient */}
      <div className="fixed bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none z-0"></div>
    </div>
  );
}

export default App;
