import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

const Techniques = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const techniques = [
        {
            key: "pencil",
            title: t("artists.pencil") || "Pencil",
            image: "https://images.unsplash.com/photo-1582201942988-13e60e4556ee?w=600&h=400&fit=crop",
        },
        {
            key: "watercolor",
            title: t("artists.watercolor") || "Watercolor",
            image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600&h=400&fit=crop",
        },
        {
            key: "pen",
            title: t("artists.pen") || "Pen",
            image: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=600&h=400&fit=crop",
        },
        {
            key: "digital",
            title: t("artists.digital") || "Digital",
            image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&h=400&fit=crop",
        },
        {
            key: "oil",
            title: t("artists.oil") || "Oil",
            image: "https://images.unsplash.com/photo-1578321272176-b7bbc0679853?w=600&h=400&fit=crop",
        },
        {
            key: "acrylic",
            title: t("artists.acrylic") || "Acrylic",
            image: "https://images.unsplash.com/photo-1549887534-1541e9326642?w=600&h=400&fit=crop",
        }
    ];

    const handleTechniqueClick = (techniqueKey) => {
        navigate(`/sketchbooks/technique?technique=${encodeURIComponent(techniqueKey)}`);
    };

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans">
            <Header />

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-25 pb-8 w-full">
                {/* Breadcrumbs */}
                

                {/* Title */}
                <div className="mb-12">
                    <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">
                        {t("user.discover_more") || "Discover"} <span className="text-[#6f63ff]">{t("user.more") || "More"}</span>
                    </h1>
                    <p className="text-gray-500 max-w-2xl text-lg leading-relaxed">
                        {t("user.discover_sub") || "Explore new styles and creators from across the platform."}
                    </p>
                </div>

                {/* Techniques Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {techniques.map((tech) => (
                        <div
                            key={tech.key}
                            onClick={() => handleTechniqueClick(tech.key)}
                            className="group cursor-pointer"
                        >
                            <div className="rounded-[30px] bg-[#bfb8ff] p-5 transition duration-300 group-hover:-translate-y-2 h-full">
                                {/* Dot indicator */}
                                <div className="mb-4 flex justify-center">
                                    <span className="h-3 w-3 rounded-full bg-[#6f63ff]" />
                                </div>
                                
                                {/* Image container */}
                                <div className="overflow-hidden rounded-2xl shadow-xl mb-4 bg-white/50">
                                    <div className="aspect-[4/3] w-full relative">
                                        <img 
                                            src={tech.image} 
                                            alt={tech.title}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            onError={(e) => {
                                                e.target.src = "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&h=400&fit=crop";
                                            }}
                                        />
                                    </div>
                                </div>
                                
                                {/* Title */}
                                <div className="rounded-xl bg-white px-3 py-4 text-center shadow-sm">
                                    <span className="text-lg font-bold text-gray-800">
                                        {tech.title} {t("user.sessions") || "Sessions"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Techniques;
