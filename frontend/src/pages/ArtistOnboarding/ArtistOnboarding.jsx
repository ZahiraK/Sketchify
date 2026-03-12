import React, { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import HelpModal from "../../components/HelpModal";
import Step1Profile from "./Step1Profile";
import Step2Studio from "./Step2Studio";
import Step3Socials from "./Step3Socials";

const ArtistOnboarding = () => {
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    displayName: "",
    location: "",
    style: "",
    bio: "",
    profileImage: null,
    studioName: "",
    brandColor: "#6366F1",
    mediums: [],
    socials: { instagram: "", twitter: "", behance: "", portfolio: "", isPublic: true },
  });

  const canGoNext = () => {
    if (step === 1) {
      return (
        formData.displayName.trim() !== "" &&
        formData.location.trim() !== "" &&
        formData.bio.length >= 10
      );
    }
    if (step === 2) {
      return formData.studioName.trim() !== "";
    }
    return true;
  };

  const handleComplete = async () => {
    const data = new FormData();

    // Append Text Data
    data.append("displayName", formData.displayName);
    data.append("location", formData.location);
    data.append("bio", formData.bio);
    data.append("studioName", formData.studioName);
    data.append("brandColor", formData.brandColor);

    // Append Arrays/Objects as JSON strings
    data.append("mediums", JSON.stringify(formData.mediums));
    data.append("socials", JSON.stringify(formData.socials));

    // Append the Profile Picture File
    if (formData.profileImage) {
      data.append("avatar", formData.profileImage);
    }

try {
    const response = await axios.post("http://127.0.0.1:8000/api/artist/onboarding", data, {
      headers: {
        "Content-Type": "multipart/form-data",
        "Authorization": `Bearer ${localStorage.getItem("token")}`, 
      },
    });
    
    toast.success("Studio setup complete!");
    window.location.href = "/artist/collection"; 

  } catch (error) {
    if (error.response) {
      // Handle Laravel Validation Errors (422)
      if (error.response.status === 422) {
        const validationErrors = error.response.data.errors;
        const firstError = Object.values(validationErrors)[0][0]; // Get the first error message
        console.error("Laravel says:", validationErrors);
        toast.error(`Error: ${firstError}`);
      } 
      // Handle Login/Token Errors (401)
      else if (error.response.status === 401) {
        toast.error("Unauthorized: Please log in again. Your token is invalid or expired.");
        console.error("Token being sent:", localStorage.getItem("token"));
      } 
      // Handle Other Server Errors (500)
      else {
        toast.error(`Server Error: ${error.response.status}`);
      }
    } else {
      toast.error("Network error. Is Laravel running?");
    }
  }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-poppins text-dark">
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      {/* --- HEADER --- */}
      <header className="bg-white py-4 px-10 flex justify-between items-center border-b border-gray-100">
        <h2 className="text-xl font-bold italic tracking-tight text-dark cursor-pointer">
          Sketchfiy
        </h2>
        <button
          onClick={() => setIsHelpOpen(true)}
          className="text-gray-400 text-sm hover:text-[#6366F1] cursor-pointer transition-colors font-medium"
        >
          Help & Support
        </button>
      </header>

      {/* --- CENTERED CONTENT AREA --- */}
      <main className="flex-1 flex flex-col items-center justify-center py-4 px-4 overflow-hidden">
        {/* PROGRESS INDICATOR */}
        <div className="w-full max-w-sm mb-6">
          <div className="flex items-center justify-between relative px-2">
            <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gray-200 -z-10"></div>
            {[1, 2, 3].map((num) => (
              <div
                key={num}
                className="flex flex-col items-center gap-2 bg-gray-50 px-2"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-all
                  ${step >= num ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" : "bg-white border-gray-200 text-gray-300"}`}
                >
                  {step > num ? "✓" : num}
                </div>
                <span
                  className={`text-[10px] font-bold uppercase tracking-tighter ${step >= num ? "text-primary" : "text-gray-300"}`}
                >
                  {num === 1
                    ? "Profile Info"
                    : num === 2
                      ? "Studio Setup"
                      : "Socials"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* --- THE FORM CARD --- */}
        <div className="w-full max-w-[500px] bg-white rounded-[40px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-8 sm:p-10">
          {step === 1 && (
            <Step1Profile
              formData={formData}
              setFormData={setFormData}
              onNext={() =>
                canGoNext()
                  ? setStep(2)
                  : toast.error("Please fill in all required fields")
              }
            />
          )}
          {step === 2 && (
            <Step2Studio
              formData={formData}
              setFormData={setFormData}
              onNext={() => setStep(3)}
              onBack={() => setStep(1)}
            />
          )}
          {step === 3 && (
            <Step3Socials
              formData={formData}
              setFormData={setFormData}
              onComplete={handleComplete}
              onBack={() => setStep(2)}
            />
          )}

          <p className="text-center text-[11px] text-gray-400 mt-8 uppercase tracking-widest font-medium">
            Step {step} of 3 :{" "}
            {step === 1
              ? "Artist Identity"
              : step === 2
                ? "Studio Config"
                : "Social Connectivity"}
          </p>
        </div>
      </main>

      {/* --- FOOTER --- */}
      <footer className="bg-white py-6 px-10 flex flex-col sm:flex-row justify-between items-center border-t border-gray-100 gap-4">
        <p className="text-[11px] text-gray-400 font-medium tracking-tight">
          2026 Sketchify. All rights reserved.
        </p>
        <div className="flex gap-6 text-[11px] text-gray-400 font-medium">
          <button className="hover:text-primary transition-colors">
            Terms Service
          </button>
          <button className="hover:text-primary transition-colors">
            Privacy policy
          </button>
          <button className="hover:text-primary transition-colors">
            Support
          </button>
        </div>
      </footer>
    </div>
  );
};

export default ArtistOnboarding;
