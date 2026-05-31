import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Search, Heart, ChevronLeft, ChevronRight, Loader2, X,
  Sparkles, ShoppingBag, Tag
} from "lucide-react";
import { useSelector } from "react-redux";
import axiosInstance from "../../api/axios";
import { formatCurrency } from "../../utils/currency";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import toast from "react-hot-toast";

function normalizeTags(tags) {
  if (Array.isArray(tags)) return tags;
  if (typeof tags === "string" && tags.trim()) {
    try {
      const parsed = JSON.parse(tags);
      return Array.isArray(parsed) ? parsed : [tags];
    } catch {
      return [tags];
    }
  }
  return [];
}

/* ── Card ─────────────────────────────────────────────────────────────────── */
function SketchCard({ listing, user }) {
  const navigate = useNavigate();
  const [liked, setLiked] = useState(listing.is_liked || false);
  const [likeCount, setLikeCount] = useState(listing.likes_count || 0);
  const [buying, setBuying] = useState(false);
  const techniqueTags = normalizeTags(listing.technique_tags);
  const ownedLicenses = Array.isArray(listing.owned_licenses) ? listing.owned_licenses : [];
  const isOwned = ownedLicenses.length > 0;
  const isOwnListing = listing.is_own_listing === true;

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!user) { toast.error("Please login to like."); return; }
    const next = !liked;
    setLiked(next);
    setLikeCount(p => next ? p + 1 : Math.max(0, p - 1));
    try { await axiosInstance.post(`/marketplace/${listing.id}/like`); }
    catch { setLiked(!next); setLikeCount(p => !next ? p + 1 : Math.max(0, p - 1)); }
  };

  const handleBuy = async (e) => {
    e.stopPropagation();

    if (isOwnListing) {
      toast("This is your listing — manage it in Artist Studio.", { icon: "🎨" });
      navigate("/artist/marketplace");
      return;
    }

    if (ownedLicenses.includes("personal")) {
      navigate("/library?tab=purchases");
      return;
    }

    if (!user) {
      navigate(`/marketplace/${listing.artist?.username}/${listing.id}`);
      return;
    }

    setBuying(true);
    try {
      const res = await axiosInstance.post("/marketplace/checkout", {
        sketchbook_id: listing.id,
        license_type: "personal",
      });
      if (res.data.checkout_url) {
        window.location.href = res.data.checkout_url;
      }
    } catch (err) {
      if (err.response?.status === 409 && err.response?.data?.download_token) {
        toast.success("You already own this sketchbook!");
        navigate("/library?tab=purchases");
      } else {
        toast.error(err.response?.data?.message || "Checkout failed");
      }
      setBuying(false);
    }
  };

  const goDetail = () => navigate(`/marketplace/${listing.artist?.username}/${listing.id}`);

  return (
    <article onClick={goDetail} style={{cursor:"pointer",background:"#fff",borderRadius:16,overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.07)",transition:"box-shadow .2s,transform .2s",display:"flex",flexDirection:"column"}}
      onMouseEnter={e=>{e.currentTarget.style.boxShadow="0 8px 32px rgba(99,91,255,0.13)";e.currentTarget.style.transform="translateY(-3px)";}}
      onMouseLeave={e=>{e.currentTarget.style.boxShadow="0 1px 4px rgba(0,0,0,0.07)";e.currentTarget.style.transform="translateY(0)";}}
    >
      {/* Image */}
      <div style={{position:"relative",overflow:"hidden",aspectRatio:"4/3",background:"#f0f0f5"}}>
        {!!listing.is_boosted && (
          <div style={{position:"absolute",top:10,left:10,zIndex:2,background:"linear-gradient(135deg,#f59e0b,#ef4444)",color:"#fff",fontSize:10,fontWeight:700,padding:"3px 8px",borderRadius:20,display:"flex",alignItems:"center",gap:3}}>
            <Sparkles size={9}/> FEATURED
          </div>
        )}
        {isOwned && (
          <div style={{position:"absolute",top:10,left:listing.is_boosted?88:10,zIndex:2,background:"rgba(22,163,74,0.92)",color:"#fff",fontSize:10,fontWeight:700,padding:"3px 8px",borderRadius:20}}>
            OWNED
          </div>
        )}
        <img src={listing.cover} alt={listing.title} style={{width:"100%",height:"100%",objectFit:"cover",transition:"transform .4s"}}
          onMouseEnter={e=>e.target.style.transform="scale(1.06)"}
          onMouseLeave={e=>e.target.style.transform="scale(1)"}
          onError={e=>{e.target.src="https://images.unsplash.com/photo-1544816155-12df9643f363?w=400&h=300&fit=crop";}}
        />
        <button onClick={handleLike} style={{position:"absolute",top:10,right:10,width:32,height:32,borderRadius:"50%",background:"rgba(255,255,255,0.92)",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 2px 8px rgba(0,0,0,0.12)",transition:"transform .15s",zIndex:2}}
          onMouseEnter={e=>e.currentTarget.style.transform="scale(1.12)"}
          onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}
        >
          <Heart size={14} style={{fill: liked?"#ef4444":"none",color: liked?"#ef4444":"#999",transition:"color .2s,fill .2s"}}/>
        </button>
        {techniqueTags.length > 0 && (
          <div style={{position:"absolute",bottom:8,left:8,display:"flex",gap:4,flexWrap:"wrap"}}>
            {techniqueTags.slice(0,2).map(t=>(
              <span key={t} style={{background:"rgba(0,0,0,0.55)",color:"#fff",fontSize:10,padding:"2px 7px",borderRadius:12,fontWeight:600,backdropFilter:"blur(4px)",textTransform:"capitalize"}}>{t}</span>
            ))}
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{padding:"14px 14px 12px",flex:1,display:"flex",flexDirection:"column",gap:6}}>
        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8}}>
          <div style={{flex:1,minWidth:0}}>
            <h3 style={{margin:0,fontSize:14,fontWeight:700,color:"#1a1a2e",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",lineHeight:1.3}}>{listing.title}</h3>
            <p style={{margin:"3px 0 0",fontSize:12,color:"#888"}}>by {listing.artist?.display_name||listing.artist?.username}</p>
          </div>
          <div style={{textAlign:"right",flexShrink:0}}>
            <p style={{margin:0,fontSize:16,fontWeight:800,color:"#635bff"}}>{formatCurrency(listing.price_personal)}</p>
            {listing.likes_count > 0 && <p style={{margin:"2px 0 0",fontSize:10,color:"#bbb",display:"flex",alignItems:"center",gap:2,justifyContent:"flex-end"}}><Heart size={9} style={{fill:"#f87171",color:"#f87171"}}/>{likeCount > 999 ? `${(likeCount/1000).toFixed(1)}k` : likeCount}</p>}
          </div>
        </div>
        {listing.description && <p style={{margin:0,fontSize:12,color:"#777",lineHeight:1.5,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{listing.description}</p>}
        <button onClick={handleBuy} disabled={buying}
          style={{marginTop:"auto",paddingTop:8,width:"100%",padding:"9px 0",borderRadius:10,border:"none",cursor:buying?"not-allowed":"pointer",background:"linear-gradient(135deg,#635bff,#8b5cf6)",color:"#fff",fontSize:12,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",gap:6,transition:"opacity .2s,transform .15s",opacity:buying?0.7:1}}
          onMouseEnter={e=>{if(!buying){e.currentTarget.style.transform="scale(1.02)";e.currentTarget.style.opacity="0.93";}}}
          onMouseLeave={e=>{e.currentTarget.style.transform="scale(1)";e.currentTarget.style.opacity="1";}}
        >
          {buying ? <Loader2 size={14} style={{animation:"spin 1s linear infinite"}}/> : isOwnListing ? <>Your Listing</> : isOwned ? <>Library</> : <><ShoppingBag size={13}/> Quick Buy</>}
        </button>
      </div>
    </article>
  );
}

/* ── Skeleton Card ────────────────────────────────────────────────────────── */
const Skel = () => (
  <div style={{background:"#fff",borderRadius:16,overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.07)"}}>
    <div style={{aspectRatio:"4/3",background:"linear-gradient(90deg,#f0f0f5 25%,#e8e8f0 50%,#f0f0f5 75%)",backgroundSize:"200% 100%",animation:"shimmer 1.5s infinite"}}/>
    <div style={{padding:14,display:"flex",flexDirection:"column",gap:8}}>
      <div style={{height:14,background:"#f0f0f5",borderRadius:6,width:"70%",animation:"shimmer 1.5s infinite"}}/>
      <div style={{height:11,background:"#f0f0f5",borderRadius:6,width:"45%",animation:"shimmer 1.5s infinite"}}/>
      <div style={{height:32,background:"#f0f0f5",borderRadius:10,marginTop:6,animation:"shimmer 1.5s infinite"}}/>
    </div>
  </div>
);

/* ── Main ─────────────────────────────────────────────────────────────────── */
const MarketplaceBrowse = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useSelector(s => s.auth);

  const init = { search: searchParams.get("search")||"", tag: searchParams.get("tag")||"", sort: searchParams.get("sort")||"popular", page: parseInt(searchParams.get("page")||"1"), min_price: searchParams.get("min_price")||"", max_price: searchParams.get("max_price")||"" };
  const [params, setParams] = useState(init);
  const [data, setData] = useState({ data: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(init.search);
  const [tags, setTags] = useState([]);
  const [priceMin, setPriceMin] = useState(init.min_price);
  const [priceMax, setPriceMax] = useState(init.max_price);

  const updateParams = useCallback((vals) => {
    setParams((prev) => ({ ...prev, ...vals }));
  }, []);

  useEffect(() => {
    const sp = new URLSearchParams();
    if (params.search) sp.set("search", params.search);
    if (params.tag) sp.set("tag", params.tag);
    if (params.sort !== "popular") sp.set("sort", params.sort);
    if (params.page > 1) sp.set("page", params.page.toString());
    if (params.min_price) sp.set("min_price", params.min_price);
    if (params.max_price) sp.set("max_price", params.max_price);
    setSearchParams(sp, { replace: true });
  }, [params, setSearchParams]);

  useEffect(() => {
    const t = setTimeout(() => { if (searchInput !== params.search) updateParams({ search: searchInput, page: 1 }); }, 500);
    return () => clearTimeout(t);
  }, [searchInput, params.search, updateParams]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    axiosInstance.get("/marketplace", { params }).then(r => { if (!cancelled) setData(r.data); }).catch(() => {}).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [params]);

  useEffect(() => { axiosInstance.get("/marketplace/tags").then(r => setTags(r.data.tags || [])).catch(() => {}); }, []);

  const setTag = (t) => updateParams({ tag: t, page: 1 });
  const clear = () => { setSearchInput(""); setPriceMin(""); setPriceMax(""); updateParams({ search:"", tag:"", min_price:"", max_price:"", sort:"popular", page:1 }); };
  const applyPrice = () => updateParams({ min_price: priceMin, max_price: priceMax, page: 1 });

  const total = data.meta?.total || 0;
  const lastPage = data.meta?.last_page || 1;

  return (
    <div style={{minHeight:"100vh",background:"#f5f5fa",display:"flex",flexDirection:"column",fontFamily:"'Inter','Segoe UI',sans-serif"}}>
      <Header/>

      {/* ── Hero search bar ─────────────────────────────────────────────── */}
      <div style={{background:"linear-gradient(135deg,#1a1a2e 0%,#16213e 60%,#0f3460 100%)",paddingTop:96,paddingBottom:40,textAlign:"center"}}>
        <h1 style={{margin:"0 0 6px",fontSize:32,fontWeight:800,color:"#fff",letterSpacing:-0.5}}>Discover Sketchbooks</h1>
        <p style={{margin:"0 0 24px",fontSize:15,color:"rgba(255,255,255,0.6)"}}>Browse thousands of original artworks by independent creators</p>
        <form onSubmit={e=>{e.preventDefault();updateParams({search:searchInput,page:1});}} style={{maxWidth:560,margin:"0 auto",display:"flex",gap:0,background:"#fff",borderRadius:14,overflow:"hidden",boxShadow:"0 8px 40px rgba(0,0,0,0.25)",padding:"6px 6px 6px 18px",alignItems:"center"}}>
          <Search size={18} style={{color:"#aaa",flexShrink:0}}/>
          <input type="text" placeholder="Search illustrations, watercolors, sketches..." value={searchInput} onChange={e=>setSearchInput(e.target.value)}
            style={{flex:1,border:"none",outline:"none",fontSize:14,color:"#1a1a2e",padding:"8px 12px",background:"transparent"}}/>
          {searchInput && <button type="button" onClick={()=>setSearchInput("")} style={{background:"none",border:"none",cursor:"pointer",color:"#bbb",padding:"0 6px"}}><X size={14}/></button>}
          <button type="submit" style={{background:"linear-gradient(135deg,#635bff,#8b5cf6)",color:"#fff",border:"none",cursor:"pointer",padding:"10px 22px",borderRadius:10,fontSize:14,fontWeight:700}}>Search</button>
        </form>
        {/* Quick category pills */}
        <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap",marginTop:16,padding:"0 16px"}}>
          {[{label:"All",value:""}, ...tags.slice(0,8).map(t=>({label:t.charAt(0).toUpperCase()+t.slice(1),value:t}))].map(c=>(
            <button key={c.value} onClick={()=>setTag(c.value)} style={{padding:"6px 16px",borderRadius:20,border:"none",cursor:"pointer",fontSize:12,fontWeight:600,transition:"all .2s",background: params.tag===c.value?"#fff":"rgba(255,255,255,0.12)",color: params.tag===c.value?"#635bff":"rgba(255,255,255,0.8)"}}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Body: sidebar + grid ────────────────────────────────────────── */}
      <main style={{flex:1,maxWidth:1300,margin:"0 auto",width:"100%",padding:"32px 20px 60px",display:"flex",gap:28,alignItems:"flex-start"}}>

        {/* Sidebar */}
        <aside style={{width:230,flexShrink:0,position:"sticky",top:90}}>
          {/* Sort */}
          <div style={{background:"#fff",borderRadius:14,padding:18,marginBottom:16,boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
            <h3 style={{margin:"0 0 12px",fontSize:13,fontWeight:700,color:"#1a1a2e",textTransform:"uppercase",letterSpacing:0.5}}>Sort By</h3>
            {[["popular","Most Popular"],["new","Newest"],["price_asc","Price: Low → High"],["price_desc","Price: High → Low"]].map(([v,l])=>(
              <button key={v} onClick={()=>updateParams({sort:v,page:1})} style={{display:"block",width:"100%",textAlign:"left",padding:"8px 10px",borderRadius:8,border:"none",cursor:"pointer",fontSize:13,fontWeight:600,marginBottom:4,background: params.sort===v?"#635bff":"transparent",color: params.sort===v?"#fff":"#555",transition:"all .15s"}}>
                {l}
              </button>
            ))}
          </div>

          {/* Price */}
          <div style={{background:"#fff",borderRadius:14,padding:18,marginBottom:16,boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
            <h3 style={{margin:"0 0 12px",fontSize:13,fontWeight:700,color:"#1a1a2e",textTransform:"uppercase",letterSpacing:0.5}}>Price Range</h3>
            <div style={{display:"flex",gap:8,marginBottom:12}}>
              <input type="number" min="0" placeholder="Min $" value={priceMin} onChange={e=>setPriceMin(e.target.value)}
                style={{width:"50%",padding:"8px 10px",borderRadius:8,border:"1.5px solid #e8e8f0",fontSize:13,outline:"none",color:"#1a1a2e"}}/>
              <input type="number" min="0" placeholder="Max $" value={priceMax} onChange={e=>setPriceMax(e.target.value)}
                style={{width:"50%",padding:"8px 10px",borderRadius:8,border:"1.5px solid #e8e8f0",fontSize:13,outline:"none",color:"#1a1a2e"}}/>
            </div>
            <button onClick={applyPrice} style={{width:"100%",padding:"9px 0",borderRadius:8,border:"none",cursor:"pointer",background:"#1a1a2e",color:"#fff",fontSize:13,fontWeight:700}}>Apply</button>
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div style={{background:"#fff",borderRadius:14,padding:18,boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
              <h3 style={{margin:"0 0 12px",fontSize:13,fontWeight:700,color:"#1a1a2e",textTransform:"uppercase",letterSpacing:0.5,display:"flex",alignItems:"center",gap:6}}><Tag size={13}/>Categories</h3>
              {tags.map(t=>(
                <button key={t} onClick={()=>setTag(params.tag===t?"":t)} style={{display:"flex",width:"100%",textAlign:"left",padding:"7px 10px",borderRadius:8,border:"none",cursor:"pointer",fontSize:13,fontWeight:500,marginBottom:2,background: params.tag===t?"#eeeeff":"transparent",color: params.tag===t?"#635bff":"#555",transition:"all .15s",textTransform:"capitalize",justifyContent:"space-between",alignItems:"center"}}>
                  {t} {params.tag===t && <X size={11}/>}
                </button>
              ))}
            </div>
          )}
        </aside>

        {/* Main content */}
        <div style={{flex:1,minWidth:0}}>
          {/* Toolbar */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20,flexWrap:"wrap",gap:10}}>
            <p style={{margin:0,fontSize:13,color:"#888",fontWeight:500}}>{loading?"Loading...": `${total.toLocaleString()} sketchbook${total!==1?"s":""} found`}</p>
            <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
              {(params.search||params.tag||params.min_price||params.max_price) && (
                <button onClick={clear} style={{display:"flex",alignItems:"center",gap:5,padding:"6px 12px",borderRadius:8,border:"1.5px solid #e0e0f0",background:"#fff",color:"#635bff",fontSize:12,fontWeight:700,cursor:"pointer"}}>
                  <X size={11}/> Clear filters
                </button>
              )}
            </div>
          </div>

          {/* Active filter pills */}
          {(params.search || params.tag || params.min_price || params.max_price) && (
            <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:16}}>
              {params.search && <span style={{display:"flex",alignItems:"center",gap:6,padding:"5px 12px",background:"#eeeeff",color:"#635bff",borderRadius:20,fontSize:12,fontWeight:600}}>Search: "{params.search}" <button onClick={()=>{setSearchInput("");updateParams({search:"",page:1});}} style={{background:"none",border:"none",cursor:"pointer",color:"#635bff",padding:0,lineHeight:1}}><X size={11}/></button></span>}
              {params.tag && <span style={{display:"flex",alignItems:"center",gap:6,padding:"5px 12px",background:"#eeeeff",color:"#635bff",borderRadius:20,fontSize:12,fontWeight:600,textTransform:"capitalize"}}>{params.tag} <button onClick={()=>setTag("")} style={{background:"none",border:"none",cursor:"pointer",color:"#635bff",padding:0,lineHeight:1}}><X size={11}/></button></span>}
              {(params.min_price||params.max_price) && <span style={{display:"flex",alignItems:"center",gap:6,padding:"5px 12px",background:"#eeeeff",color:"#635bff",borderRadius:20,fontSize:12,fontWeight:600}}>Price: {formatCurrency(params.min_price||0)} – {params.max_price ? formatCurrency(params.max_price) : "∞"} <button onClick={()=>{setPriceMin("");setPriceMax("");updateParams({min_price:"",max_price:"",page:1});}} style={{background:"none",border:"none",cursor:"pointer",color:"#635bff",padding:0,lineHeight:1}}><X size={11}/></button></span>}
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:20}}>
              {[...Array(12)].map((_,i)=><Skel key={i}/>)}
            </div>
          ) : data.data.length === 0 ? (
            <div style={{background:"#fff",borderRadius:20,padding:"80px 40px",textAlign:"center",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
              <div style={{fontSize:48,marginBottom:16}}>🎨</div>
              <h3 style={{margin:"0 0 8px",fontSize:20,fontWeight:700,color:"#1a1a2e"}}>No sketchbooks found</h3>
              <p style={{margin:"0 0 24px",color:"#888",fontSize:14}}>Try adjusting your filters or search term.</p>
              <button onClick={clear} style={{padding:"10px 28px",borderRadius:10,border:"none",cursor:"pointer",background:"#635bff",color:"#fff",fontSize:14,fontWeight:700}}>Clear all filters</button>
            </div>
          ) : (
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:20}}>
              {data.data.map(l=><SketchCard key={l.id} listing={l} user={user}/>)}
            </div>
          )}

          {/* Pagination */}
          {lastPage > 1 && (
            <div style={{display:"flex",justifyContent:"center",gap:8,marginTop:40,alignItems:"center"}}>
              <button disabled={params.page===1} onClick={()=>updateParams({page:params.page-1})} style={{width:38,height:38,borderRadius:10,border:"1.5px solid #e0e0f0",background:"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#555",opacity:params.page===1?0.4:1}}>
                <ChevronLeft size={16}/>
              </button>
              {Array.from({length:Math.min(lastPage,7)},(_,i)=>i+1).map(p=>(
                <button key={p} onClick={()=>updateParams({page:p})} style={{width:38,height:38,borderRadius:10,border:"1.5px solid"+(params.page===p?"#635bff":"#e0e0f0"),background:params.page===p?"#635bff":"#fff",color:params.page===p?"#fff":"#555",fontSize:13,fontWeight:700,cursor:"pointer"}}>
                  {p}
                </button>
              ))}
              <button disabled={params.page===lastPage} onClick={()=>updateParams({page:params.page+1})} style={{width:38,height:38,borderRadius:10,border:"1.5px solid #e0e0f0",background:"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#555",opacity:params.page===lastPage?0.4:1}}>
                <ChevronRight size={16}/>
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer/>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        * { box-sizing: border-box; }
        input:focus { border-color: #635bff !important; box-shadow: 0 0 0 3px rgba(99,91,255,0.12); }
      `}</style>
    </div>
  );
};

export default MarketplaceBrowse;
