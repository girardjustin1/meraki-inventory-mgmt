/** A page title as the app sets it: one accent word, and the one line under it that says what matters now. */
export const TitleSample = () => (
    <div className="sb-unstyled my-6 rounded-xl bg-primary p-6 ring-1 ring-secondary ring-inset">
        <p className="text-xl font-semibold text-primary lg:text-display-xs">
            Stock at <em className="accent">Lynnfield</em>
        </p>
        <p className="mt-1 text-sm text-tertiary lg:text-md">4 out and 36 low across 145 supplies. 39 suggested for the next order.</p>
        <p className="mt-4 text-xs text-tertiary">A page title with its accent word and the line under it, in the classes the app uses.</p>
    </div>
);
