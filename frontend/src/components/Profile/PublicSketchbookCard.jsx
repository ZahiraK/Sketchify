import React from "react";
import { useNavigate } from "react-router-dom";
import SketchbookCard from "../ArtistStudio/SketchbookCard";

const PublicSketchbookCard = ({
  sketchbook,
  username,
  brand = "#6366F1",
  baseViewerPath = "",
}) => {
  const navigate = useNavigate();

  if (!sketchbook) return null;

  const handleClick = () => {
    const base = baseViewerPath || "";
    navigate(`${base}/profile/${username}/sketchbook/${sketchbook.id}/read`);
  };

  return (
    <SketchbookCard 
      sketchbook={sketchbook} 
      brand={brand} 
      onClick={handleClick}
      // Note: We deliberately do NOT pass onEdit, onArchive, onDelete 
      // so the hover control buttons will be hidden.
    />
  );
};

export default PublicSketchbookCard;
