# Procedural Starship Creator

![Starship creator](https://github.com/user-attachments/assets/6e50d286-1974-40d9-94d0-7ec32d0db0d9)
<img width="987" height="512" alt="scrn4" src="https://github.com/user-attachments/assets/3ee40b0f-1e75-4c4d-bcd5-24ce67868b90" />

A powerful 3D procedural starship creator built with React and Three.js. This tool allows you to design unique starships from the ground up by adjusting a vast array of parameters.

## Features

*   **Deep Customization:** Tweak dozens of parameters for every part of the ship, from the primary hull and nacelles to the pylons and impulse engines.
*   **Procedural Generation:** Create coherent ships from proven archetype bases, or refit the current ship with a new look while keeping its shape.
*   **Adaptive Camera:** Each loaded, generated or refitted ship is framed automatically, and the **Frame Ship** button fits any design at any scale.
*   **Advanced Texturing:** Apply detailed, customizable procedural textures to your ship's hull, complete with panel lines and emissive windows.
*   **Real-time 3D Viewport:** See your creation come to life in a dynamic 3D scene with adjustable lighting and environments.
*   **Orthographic Views:** Utilize top, front, side, and bottom views for precise adjustments.
*   **Save & Load:** Save your favorite designs locally in your browser to continue your work later.
*   **Import & Export:** Share your designs with others by exporting them as JSON files, or export your 3D model as a GLB file for use in other applications.

## How to Use

1.  **Explore the Controls:** The right-hand panel contains all the parameters for customizing your starship, organized into collapsible sections.
2.  **Adjust Sliders:** Drag the sliders to modify shapes, sizes, and positions in real-time.
3.  **Toggle Components:** Enable or disable major ship parts like the engineering hull, nacelles, or connecting neck.
4.  **Tune Materials:** On the **Design** tab, open **Material Synthesis → Hull Texturing**. Change seeds, windows and colours; textures update automatically.
5.  **Manage Your Designs:** Open the **System** tab to use:
    *   **Design Generator:** Create a new ship from a cruiser, explorer, escort or four-nacelle dreadnought base.
    *   **Refit Current Ship:** Recolour and re-detail the current ship without changing its shape.
    *   **Stock Designs:** Start from a pre-made template.
    *   **File Operations:** Import, export JSON, PNG or GLB.
    *   **Local Database:** Save and load your own creations.

## Technology Stack

*   **Frontend:** React, TypeScript
*   **3D Rendering:** Three.js, React Three Fiber, Drei
*   **UI:** Tailwind CSS for styling.
