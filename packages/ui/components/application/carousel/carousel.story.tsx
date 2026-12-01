import type { FC } from "react";
import * as Carousels from "./carousel.demo";

export default {
    title: "Components/Untitled UI/Application/Carousels",
    // Pinned so links to these stories still open after the Dec 1, 2026 reorganisation.
    id: "application-carousels",
    decorators: [
        (Story: FC) => (
            <div className="flex min-h-screen items-center justify-center bg-primary p-8">
                <div>
                    <Story />
                </div>
            </div>
        ),
    ],
};

export const CarouselMd = () => <Carousels.CarouselMd />;
CarouselMd.storyName = "Carousel md";

export const CarouselLg = () => <Carousels.CarouselLg />;
CarouselLg.storyName = "Carousel lg";
