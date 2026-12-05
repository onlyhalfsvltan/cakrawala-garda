            <div className="relative min-h-[260px] flex-1 bg-[#18231e] sm:min-h-[380px]">
              <Cropper
                image={cropSource}
                crop={crop}
                zoom={zoom}
                aspect={cropAspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={handleCropComplete}
                restrictPosition={false}
                showGrid
              />
            </div>

            <div className="space-y-4 border-t border-[#e5e8e2] px-5 py-4 sm:px-7">
              <div>
                <p className="mb-2 text-xs font-semibold text-[#526157]">Rasio gambar</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: "Asli", value: originalAspect },
                    { label: "1:1", value: 1 },
                    { label: "4:5", value: 4 / 5 },
                    { label: "3:4", value: 3 / 4 },
                    { label: "9:16", value: 9 / 16 },
                    { label: "4:3", value: 4 / 3 },
                    { label: "3:2", value: 3 / 2 },
                    { label: "16:9", value: 16 / 9 },
                  ].map((ratio) => {
                    const active = cropAspect === ratio.value;
                    return (
                      <button
                        key={ratio.label}
                        type="button"
                        onClick={() => setCropAspect(ratio.value)}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${active ? "border-[#153f32] bg-[#153f32] text-white" : "border-[#dce4dc] bg-white text-[#526157] hover:border-[#153f32]"}`}
                      >
                        {ratio.label}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3">
                  <p className="mb-2 text-xs font-semibold text-[#526157]">Rasio custom (lebar : tinggi)</p>
                  <div className="flex items-center gap-2">
                    <input
                      aria-label="Lebar rasio custom"
                      type="number"
                      min={1}
                      max={100}
                      value={customAspectWidth}
                      onChange={(event) => {
                        const value = Math.max(1, Math.min(100, Number(event.target.value) || 1));
                        setCustomAspectWidth(value);
                        setCropAspect(value / customAspectHeight);
                      }}
                      className="w-20 rounded-lg border border-[#dce4dc] px-3 py-2 text-sm text-[#26332e] outline-none focus:border-[#153f32]"
                    />
                    <span className="text-sm text-[#8a948d]">:</span>
                    <input
                      aria-label="Tinggi rasio custom"
                      type="number"
                      min={1}
                      max={100}
                      value={customAspectHeight}
                      onChange={(event) => {
                        const value = Math.max(1, Math.min(100, Number(event.target.value) || 1));
                        setCustomAspectHeight(value);
                        setCropAspect(customAspectWidth / value);
                      }}
                      className="w-20 rounded-lg border border-[#dce4dc] px-3 py-2 text-sm text-[#26332e] outline-none focus:border-[#153f32]"
                    />
                    <button
                      type="button"
                      onClick={() => setCropAspect(customAspectWidth / customAspectHeight)}
                      className="rounded-lg bg-[#edf2ed] px-3 py-2 text-xs font-semibold text-[#153f32] hover:bg-[#dfe9df]"
                    >
                      Terapkan
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#526157]">
                  <label htmlFor="gallery-crop-zoom">Zoom</label>
                  <span>{zoom.toFixed(1)}x</span>
                </div>
                <input
                  id="gallery-crop-zoom"
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(event) => setZoom(Number(event.target.value))}
                  className="w-full accent-[#153f32]"
                />
              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={cancelCrop} disabled={applyingCrop} className={`${buttonClass} border border-[#e5e8e2] text-[#59665e] hover:bg-[#f7f7f2]`}>Batal</button>
                <button type="button" onClick={() => void applyCrop()} disabled={applyingCrop || !croppedAreaPixels} className={`${buttonClass} bg-[#153f32] text-white hover:bg-[#102f26]`}>
                  {applyingCrop && <LoaderCircle size={16} className="animate-spin" />}
                  {applyingCrop ? "Memproses..." : "Terapkan Crop"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
