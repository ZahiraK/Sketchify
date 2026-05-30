import React from "react";
import { ArrowLeft, Settings, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ImageEditorModal from "../../components/ArtistStudio/CreateSketchbookWizard/ImageEditorModal";
import EditSketchbookModal from "../../components/ArtistStudio/EditSketchbookModal";
import { getImageUrl } from "../../utils/imageUrl";
import { useSketchbookOverview } from "../../hooks/useSketchbookOverview";
import { usePlans } from "../../hooks/usePlans";
import PageSlot from "../../components/ArtistStudio/SketchbookOverview/PageSlot";
import OverviewEmptyState from "../../components/ArtistStudio/SketchbookOverview/OverviewEmptyState";
import OverviewTopBar from "../../components/ArtistStudio/SketchbookOverview/OverviewTopBar";
import MarketplaceListingPanel from "../../components/ArtistStudio/SketchbookOverview/MarketplaceListingPanel";
import {
  AiRejectionModal,
  PagePreviewLightbox,
  PdfExtractOverlay,
  UploadProgressOverlay,
} from "../../components/ArtistStudio/SketchbookOverview/OverviewOverlays";

const SketchbookOverview = () => {
  const navigate = useNavigate();
  const { freePlan, proPlan } = usePlans();
  const overview = useSketchbookOverview();

  const {
    id,
    user,
    brand,
    uploadRef,
    sketchbook,
    setSketchbook,
    pages,
    loading,
    uploading,
    isExtracting,
    extractProgress,
    editing,
    setEditing,
    previewingPage,
    setPreviewingPage,
    settingsOpen,
    setSettingsOpen,
    aiRejections,
    setAiRejections,
    uploadProgress,
    listPanelOpen,
    setListPanelOpen,
    listPricePersonal,
    setListPricePersonal,
    listPriceCommercial,
    setListPriceCommercial,
    listDesc,
    setListDesc,
    isListing,
    handleSaveListing,
    handleUnlist,
    handleDragStart,
    handleDragEnter,
    handleDragEnd,
    handleUploadPages,
    handleSlotUpload,
    handleSetCover,
    handleDeletePage,
    handleEditorConfirm,
    handleRead,
    editorPage,
    isEmpty,
    slots,
  } = overview;

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: brand }} />
      </div>
    );
  }

  return (
    <main className="flex-1 px-4 md:px-8 py-6 md:py-10 max-w-5xl mx-auto w-full">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate("/artist/sketchbooks")}
          className="flex items-center gap-2 text-[#8895A6] hover:text-[#0F172A] transition-colors text-[13px] font-semibold group"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center border border-gray-200 bg-white shadow-sm transition-all group-hover:border-gray-300 group-hover:shadow-md">
            <ArrowLeft size={14} />
          </div>
          <span className="hidden sm:inline">My Sketchbooks</span>
        </button>

        {sketchbook && (
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 text-[12px] font-semibold text-[#8895A6] hover:text-[#0F172A] hover:border-gray-300 transition-all"
            title="Edit sketchbook details"
          >
            <Settings size={13} />
            <span className="hidden sm:inline">Settings</span>
          </button>
        )}
      </div>

      {isEmpty && (
        <OverviewEmptyState
          sketchbook={sketchbook}
          brand={brand}
          uploading={uploading}
          uploadRef={uploadRef}
          onUpload={handleUploadPages}
        />
      )}

      {!isEmpty && (
        <OverviewTopBar
          sketchbook={sketchbook}
          pagesCount={pages.length}
          user={user}
          sketchbookId={id}
          brand={brand}
          uploading={uploading}
          uploadRef={uploadRef}
          onUpload={handleUploadPages}
          onRead={handleRead}
        />
      )}

      {!isEmpty && sketchbook?.cover?.image && (
        <div className="flex items-center gap-4 mb-6 p-4 bg-amber-50 border border-amber-100 rounded-2xl">
          <img
            src={getImageUrl(sketchbook.cover.image)}
            alt="cover"
            className="w-14 object-cover rounded-lg border-2 border-amber-200 flex-shrink-0"
            style={{ height: 72 }}
          />
          <div>
            <div className="flex items-center gap-1.5 mb-0.5">
              <Star size={12} fill="#F59E0B" className="text-amber-400" />
              <p className="text-[12px] font-bold text-amber-700">Current Cover</p>
            </div>
            <p className="text-[11px] text-amber-600">
              Hover over any page tile below and click the star to change it.
            </p>
          </div>
        </div>
      )}

      {!isEmpty && (
        <MarketplaceListingPanel
          sketchbook={sketchbook}
          user={user}
          freePlan={freePlan}
          proPlan={proPlan}
          listPanelOpen={listPanelOpen}
          setListPanelOpen={setListPanelOpen}
          listPricePersonal={listPricePersonal}
          setListPricePersonal={setListPricePersonal}
          listPriceCommercial={listPriceCommercial}
          setListPriceCommercial={setListPriceCommercial}
          listDesc={listDesc}
          setListDesc={setListDesc}
          isListing={isListing}
          onSave={handleSaveListing}
          onUnlist={handleUnlist}
        />
      )}

      <div>
        {!isEmpty && (
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <h3 className="text-[14px] md:text-[16px] font-bold text-[#0F172A]">Structure Overview</h3>
            <p className="text-[11px] text-[#8895A6]">Hover a page to edit, set cover, or delete</p>
          </div>
        )}

        <div className="grid grid-cols-4 md:grid-cols-5 gap-2.5 md:gap-5">
          {slots.map((page, i) => (
            <PageSlot
              key={i}
              index={i}
              page={page}
              brand={brand}
              onUpload={handleSlotUpload}
              onEdit={page ? setEditing : undefined}
              onSetCover={page ? handleSetCover : undefined}
              onDelete={page ? handleDeletePage : undefined}
              onPreview={page ? setPreviewingPage : undefined}
              dragStart={handleDragStart}
              dragEnter={handleDragEnter}
              dragEnd={handleDragEnd}
            />
          ))}
        </div>
      </div>

      {editing && editorPage && (
        <ImageEditorModal
          page={editorPage}
          brand={brand}
          onConfirm={handleEditorConfirm}
          onClose={() => setEditing(null)}
        />
      )}

      {settingsOpen && sketchbook && (
        <EditSketchbookModal
          sketchbook={sketchbook}
          brand={brand}
          onClose={() => setSettingsOpen(false)}
          onSuccess={(updated) => {
            setSketchbook((s) => ({ ...s, ...updated }));
            setSettingsOpen(false);
          }}
        />
      )}

      {isExtracting && <PdfExtractOverlay brand={brand} extractProgress={extractProgress} />}
      <UploadProgressOverlay brand={brand} uploadProgress={uploadProgress} />
      <PagePreviewLightbox page={previewingPage} onClose={() => setPreviewingPage(null)} />
      <AiRejectionModal
        rejections={aiRejections}
        brand={brand}
        onClose={() => setAiRejections([])}
      />
    </main>
  );
};

export default SketchbookOverview;
