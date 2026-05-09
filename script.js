// GSAP ScrollTrigger disabled to avoid scroll conflicts
// gsap.registerPlugin(ScrollTrigger);

// Wheel-specific descriptions based on position
const wheelDescriptions = {
    'lift-wheel': {
        center: 'Neutral shadows',
        up: 'Lifted / Faded blacks',
        down: 'Darker / Richer blacks',
        colorTint: 'Tint to shadows'
    },
    'gamma-wheel': {
        center: 'Neutral midtones',
        up: 'Whiter / Brighter midtones',
        down: 'Blacker / Darker midtones',
        colorTint: 'Tint to midtones'
    },
    'gain-wheel': {
        center: 'Neutral highlights',
        up: 'Brighter / Blown highlights',
        down: 'Darker / Recovered highlights',
        colorTint: 'Tint to highlights'
    },
    'offset-wheel': {
        center: 'Neutral overall tone',
        up: 'Brighter overall',
        down: 'Darker overall',
        colorTint: 'Overall tone shift'
    }
};

// HDR zone descriptions
const hdrZoneDescriptions = {
    'blacks': {
        center: 'Neutral deepest blacks',
        up: 'Lifted blacks (lighter)',
        down: 'Crushed blacks (richer)',
        colorTint: 'Deepest blacks tone'
    },
    'darks': {
        center: 'Neutral shadow detail',
        up: 'Brighter shadow texture',
        down: 'Darker shadow detail',
        colorTint: 'Shadow tone shift'
    },
    'shadows': {
        center: 'Neutral dark regions',
        up: 'Lifted dark areas',
        down: 'Deepened shadows',
        colorTint: 'Shadow colour'
    },
    'lights': {
        center: 'Neutral bright midtones',
        up: 'Brighter midtones',
        down: 'Darker midtones',
        colorTint: 'Midtone colour'
    },
    'highlights': {
        center: 'Neutral bright areas',
        up: 'Blown highlights',
        down: 'Recovered detail',
        colorTint: 'Highlight colour'
    },
    'speculars': {
        center: 'Neutral specular shine',
        up: 'Brighter speculars',
        down: 'Dimmer highlights',
        colorTint: 'Specular tone'
    },
    'global': {
        center: 'Neutral overall',
        up: 'Overall brighter',
        down: 'Overall darker',
        colorTint: 'Overall image tone'
    }
};

// Hotspot information for images
const hotspotInfo = {
    zones: {
        blacks: 'Adjust the deepest blacks. Use colour puck for tone, white arc to lift or crush blacks.',
        darks: 'Control shadow texture. Brighten for softer shadows, darken for richer blacks.',
        shadows: 'Adjust general dark regions. Good for shadow lift or deepening shadows for mood.',
        lights: 'Control bright midtones and skin tones. Most important for faces and balance.',
        highlights: 'Brighten or tone bright areas like skies and windows. Control the glow effect.',
        speculars: 'Control tiny highlights and shine. For sparkle, gloss, reflections, and light sources.',
        global: 'Adjust entire image uniformly. Quick overall colour and brightness shifts.'
    },
    wheels: {
        lift: 'LIFT - Controls shadows and blacks. Brighten dark areas or add color to shadows.',
        gamma: 'GAMMA - Adjusts midtones. Most visible color and luminance adjustments for balance.',
        gain: 'GAIN - Controls highlights and bright areas. Brighten or tone whites and bright regions.',
        offset: 'OFFSET - Affects the entire image uniformly. Quick overall brightness and color shifts.'
    },
    controls: {
        temp: 'TEMP - Temperature: Blue ↔ Orange. Cool shadows (blue) or warm highlights (orange).',
        tint: 'TINT - Tint: Green ↔ Magenta. Correct white balance or add mood.',
        contrast: 'CONTRAST - Increases or decreases image contrast overall.',
        pivot: 'PIVOT - Sets the contrast point - where brightness pivots.',
        'mid-detail': 'MID/DETAIL - Sharpens or softens midtone detail clarity and definition.',
        'color-boost': 'COLOR BOOST - Enhances saturation for a more vibrant look.',
        shadows: 'SHADOWS - Controls shadow lift or deepening for mood and detail.',
        highlights: 'HIGHLIGHTS - Adjusts highlight retention and tone in bright areas.',
        saturation: 'SATURATION - Overall color saturation control for the image.',
        hue: 'HUE - Rotates all colors. Shifts the entire colour palette.',
        'lum-mix': 'LUM MIX - Controls luminance mixing between color and luminance channels.'
    }
};

// Color wheel hues (0-360 degrees)
const colorWheelMap = {
    0: '#ff0000',      // Red
    30: '#ff7f00',     // Orange
    60: '#ffff00',     // Yellow
    90: '#00ff00',     // Green
    120: '#00ff7f',    // Green-Cyan
    150: '#00ffff',    // Cyan
    180: '#0080ff',    // Blue
    210: '#0000ff',    // Blue
    240: '#7f00ff',    // Magenta
    270: '#ff00ff',    // Magenta
    300: '#ff0080',    // Magenta-Red
    330: '#ff0000'     // Red
};

// Get approximate color for an angle (0-360 degrees)
function getColorForAngle(angle) {
    angle = ((angle % 360) + 360) % 360;
    const nearest = Math.round(angle / 30) * 30;
    return colorWheelMap[nearest];
}

// Get color name for angle
function getColorNameForAngle(angle) {
    angle = ((angle % 360) + 360) % 360;
    if (angle < 15 || angle >= 345) return 'Red';
    if (angle < 45) return 'Orange';
    if (angle < 75) return 'Yellow';
    if (angle < 105) return 'Lime';
    if (angle < 135) return 'Green';
    if (angle < 165) return 'Cyan';
    if (angle < 195) return 'Blue';
    if (angle < 225) return 'Indigo';
    if (angle < 255) return 'Magenta';
    if (angle < 285) return 'Magenta';
    if (angle < 315) return 'Purple';
    return 'Red';
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    updateActiveNav();
    initializeCardClickHandlers();
    // Disable GSAP animations as they conflict with scroll
    // initializeAnimations();
    initializeInteractivity();
    initializeWheelInteractivity();
    centerAllPucks();
    initializeImageHotspots();
});

function updateActiveNav() {
    // Get current page filename
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    // Update nav links
    document.querySelectorAll('.nav-links a').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

function initializeCardClickHandlers() {
    // Add click handlers to wheel cards to scroll to sections
    const wheelCards = document.querySelectorAll('.wheel-card[data-wheel]');
    wheelCards.forEach(card => {
        card.addEventListener('click', function() {
            const wheelType = this.getAttribute('data-wheel');
            const targetSection = document.querySelector(`[data-wheel-detail="${wheelType}"]`);
            if (targetSection) {
                const targetPos = targetSection.getBoundingClientRect().top + window.scrollY - 100;
                smoothScroll(targetPos, 800);
            }
        });
    });

    // Add click handlers to HDR zone cards (use setTimeout to ensure DOM is ready)
    setTimeout(() => {
        const hdrCards = document.querySelectorAll('.hdr-zone-card[data-hdr-zone]');
        hdrCards.forEach(card => {
            card.addEventListener('click', function() {
                const zoneType = this.getAttribute('data-hdr-zone');
                const targetSection = document.querySelector(`[data-hdr-detail="${zoneType}"]`);
                if (targetSection) {
                    const targetPos = targetSection.getBoundingClientRect().top + window.scrollY - 100;
                    smoothScroll(targetPos, 800);
                }
            });
        });
    }, 500);
}

// Smooth scroll without GSAP conflicts
function smoothScroll(targetY, duration) {
    // Use browser's native smooth scroll
    window.scrollTo({
        top: targetY,
        left: 0,
        behavior: 'smooth'
    });
}

function initializeWheelInteractivity() {
    const pucks = document.querySelectorAll('.wheel-puck');
    console.log('Initializing wheel interactivity for ' + pucks.length + ' pucks');
    let activePuck = null;
    let activeWheel = null;

    pucks.forEach(puck => {
        puck.addEventListener('mousedown', (e) => {
            e.preventDefault();
            activePuck = puck;
            activeWheel = puck.closest('.wheel-blueprint');
            if (activeWheel) {
                activeWheel.classList.add('dragging');
                puck.classList.add('dragging');
            }
            document.addEventListener('mousemove', onPuckDrag);
            document.addEventListener('mouseup', onPuckRelease);
        });

        // Touch support for mobile
        puck.addEventListener('touchstart', (e) => {
            e.preventDefault();
            activePuck = puck;
            activeWheel = puck.closest('.wheel-blueprint');
            if (activeWheel) {
                activeWheel.classList.add('dragging');
                puck.classList.add('dragging');
            }
            document.addEventListener('touchmove', onPuckDrag);
            document.addEventListener('touchend', onPuckRelease);
        });
    });

    function onPuckDrag(e) {
        if (!activePuck || !activeWheel) return;

        const wheelRect = activeWheel.getBoundingClientRect();
        const wheelCenterX = wheelRect.left + wheelRect.width / 2;
        const wheelCenterY = wheelRect.top + wheelRect.height / 2;
        
        // Get mouse or touch position
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        
        if (!clientX || !clientY) return;

        // Calculate position relative to wheel center
        const deltaX = clientX - wheelCenterX;
        const deltaY = clientY - wheelCenterY;
        
        // Calculate angle (0-360 degrees)
        let angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
        angle = (angle + 90 + 360) % 360;
        
        // Limit to wheel boundary (radius constraint)
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        const maxRadius = wheelRect.width / 2 - 15;
        const constrainedDistance = Math.min(distance, maxRadius);
        
        // Calculate new position
        const constrainedAngle = Math.atan2(deltaY, deltaX);
        const posX = wheelCenterX + constrainedDistance * Math.cos(constrainedAngle) - wheelRect.left;
        const posY = wheelCenterY + constrainedDistance * Math.sin(constrainedAngle) - wheelRect.top;
        
        // Update puck position
        activePuck.style.left = posX + 'px';
        activePuck.style.top = posY + 'px';
        
        // Update wheel color based on angle
        const color = getColorForAngle(angle);
        const colorName = getColorNameForAngle(angle);
        
        activeWheel.style.borderColor = color;
        activeWheel.style.transition = 'border-color 0.1s ease';
        
        // Update puck color
        activePuck.style.borderColor = color;
        
        // Apply wheel appearance changes based on wheel type and puck position
        updateWheelAppearance(activeWheel, constrainedDistance, maxRadius, angle);
        
        // Update description based on puck position
        updateWheelDescription(activeWheel, constrainedDistance, maxRadius, angle, colorName);
        
        // Show color label
        updateColorLabel(activePuck, colorName, color);
    }

    function onPuckRelease() {
        if (activePuck && activeWheel) {
            activeWheel.classList.remove('dragging');
            activePuck.classList.remove('dragging');
            removeColorLabel(activePuck);
            resetWheelAppearance(activeWheel);
        }
        activePuck = null;
        activeWheel = null;
        document.removeEventListener('mousemove', onPuckDrag);
        document.removeEventListener('mouseup', onPuckRelease);
        document.removeEventListener('touchmove', onPuckDrag);
        document.removeEventListener('touchend', onPuckRelease);
    }
}

// Update wheel appearance based on type and puck distance
function updateWheelAppearance(wheel, distance, maxRadius, angle) {
    const normalizedDistance = distance / maxRadius; // 0 to 1
    
    // Determine wheel type from class names
    let wheelEffect = '';
    
    if (wheel.classList.contains('lift-wheel')) {
        // Lift: darker blacks on pull down (towards bottom), lighter on pull up
        // Use brightness filter: lower = darker
        const brightnessFactor = 0.6 + (0.4 * (normalizedDistance * 0.5)); // Range 0.6 to 0.8
        wheelEffect = `brightness(${brightnessFactor})`;
    } else if (wheel.classList.contains('gamma-wheel')) {
        // Gamma: whiter (brighter) or blacker (darker) based on vertical position
        // Pull up = whiter, pull down = blacker
        const angleDiff = Math.abs(angle - 180); // 0 is left, 180 is right
        const verticalInfluence = Math.cos(angle * Math.PI / 180); // Positive = upward
        const brightnessFactor = 1.0 + (verticalInfluence * normalizedDistance * 0.4); // Range 0.6 to 1.4
        wheelEffect = `brightness(${Math.max(0.6, Math.min(1.4, brightnessFactor))})`;
    } else if (wheel.classList.contains('gain-wheel')) {
        // Gain: brighter highlights on pull up, dimmer on pull down
        const verticalInfluence = Math.cos(angle * Math.PI / 180); // Positive = upward
        const brightnessFactor = 1.0 + (verticalInfluence * normalizedDistance * 0.5); // Range 0.5 to 1.5
        wheelEffect = `brightness(${Math.max(0.5, Math.min(1.5, brightnessFactor))})`;
    } else if (wheel.classList.contains('offset-wheel')) {
        // Offset: overall tone shift - both color and brightness
        const brightnessFactor = 0.8 + (0.4 * normalizedDistance); // Range 0.8 to 1.2
        wheelEffect = `brightness(${brightnessFactor}) saturate(1.1)`;
    } else {
        // HDR wheels - generic brightness and saturation effect
        const verticalInfluence = Math.cos(angle * Math.PI / 180); // Positive = upward
        const brightnessFactor = 1.0 + (verticalInfluence * normalizedDistance * 0.3); // Range 0.7 to 1.3
        wheelEffect = `brightness(${Math.max(0.7, Math.min(1.3, brightnessFactor))}) saturate(1.05)`;
    }
    
    if (wheelEffect) {
        wheel.style.filter = wheelEffect;
    }
}

// Reset wheel appearance when released
function resetWheelAppearance(wheel) {
    wheel.style.filter = 'none';
    wheel.style.borderColor = '';
}

// Update wheel description based on puck position
function updateWheelDescription(wheel, distance, maxRadius, angle, colorName) {
    // Find the parent wheel-detail or hdr-detail section
    const wheelDetail = wheel.closest('.wheel-detail') || wheel.closest('.hdr-detail');
    if (!wheelDetail) return;
    
    // Find or create description element
    let descElement = wheelDetail.querySelector('.detail-description-dynamic');
    if (!descElement) {
        const detailContent = wheelDetail.querySelector('.detail-content');
        if (!detailContent) return;
        
        descElement = document.createElement('div');
        descElement.className = 'detail-description-dynamic';
        
        // Insert after the intro paragraph
        const intro = detailContent.querySelector('.detail-intro');
        if (intro) {
            intro.after(descElement);
        } else {
            detailContent.insertBefore(descElement, detailContent.firstChild);
        }
    }
    
    // Calculate vertical influence (positive = up, negative = down)
    const verticalInfluence = Math.cos(angle * Math.PI / 180);
    const normalizedDistance = distance / maxRadius;
    
    // Check if this is an HDR zone
    const hdrZone = wheelDetail.getAttribute('data-hdr-detail');
    if (hdrZone) {
        // Use HDR zone-specific descriptions
        const descriptions = hdrZoneDescriptions[hdrZone];
        if (!descriptions) {
            descElement.textContent = 'Adjusting ' + hdrZone;
            return;
        }
        
        let description = descriptions.center;
        
        if (normalizedDistance > 0.2) {
            if (verticalInfluence > 0.3) {
                description = descriptions.up;
            } else if (verticalInfluence < -0.3) {
                description = descriptions.down;
            } else {
                description = descriptions.colorTint + ` (${colorName})`;
            }
        } else {
            description = descriptions.center;
        }
        
        descElement.textContent = description;
        return;
    }
    
    // Get wheel type (for primaries)
    let wheelType = 'offset-wheel'; // default
    if (wheel.classList.contains('lift-wheel')) wheelType = 'lift-wheel';
    else if (wheel.classList.contains('gamma-wheel')) wheelType = 'gamma-wheel';
    else if (wheel.classList.contains('gain-wheel')) wheelType = 'gain-wheel';
    
    const descriptions = wheelDescriptions[wheelType];
    
    // For Primaries wheels, show wheel-specific feedback
    let description = descriptions.center;
    
    if (normalizedDistance > 0.2) {
        if (verticalInfluence > 0.3) {
            description = descriptions.up;
        } else if (verticalInfluence < -0.3) {
            description = descriptions.down;
        } else {
            description = descriptions.colorTint + ` (${colorName})`;
        }
    } else {
        description = descriptions.center;
    }
    
    descElement.textContent = description;
}

function updateColorLabel(puck, colorName, hexColor) {
    let label = puck.querySelector('.wheel-puck-label');
    if (!label) {
        label = document.createElement('div');
        label.className = 'wheel-puck-label';
        puck.appendChild(label);
    }
    label.textContent = colorName;
    label.style.opacity = '1';
    label.style.borderColor = hexColor;
    label.style.color = hexColor;
}

function removeColorLabel(puck) {
    const label = puck.querySelector('.wheel-puck-label');
    if (label) {
        label.style.opacity = '0';
    }
}

// Center all pucks on their wheels
function centerAllPucks() {
    document.querySelectorAll('.wheel-puck').forEach(puck => {
        puck.style.left = '50%';
        puck.style.top = '50%';
        puck.style.transform = 'translate(-50%, -50%)';
    });
}

// Make hotspots draggable for positioning
let draggedHotspot = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

function makeHotspotsDraggable() {
    const allHotspots = document.querySelectorAll('.image-hotspots circle.hotspot, .image-hotspots rect.hotspot');
    
    allHotspots.forEach(hotspot => {
        hotspot.style.cursor = 'pointer';
        hotspot.addEventListener('mousedown', handleHotspotDragStart);
    });
    
    document.addEventListener('mousemove', handleHotspotDrag);
    document.addEventListener('mouseup', handleHotspotDragEnd);
}

function handleHotspotDragStart(e) {
    draggedHotspot = this;
    const svg = this.closest('svg');
    const svgRect = svg.getBoundingClientRect();
    const hotspotRect = this.getBoundingClientRect();
    
    // Convert screen coordinates to SVG coordinates
    const scaleX = 1000 / svgRect.width;
    const scaleY = 1000 / svgRect.height;
    
    if (this.tagName === 'circle') {
        dragOffsetX = (e.clientX - svgRect.left) * scaleX - parseFloat(this.getAttribute('cx'));
        dragOffsetY = (e.clientY - svgRect.top) * scaleY - parseFloat(this.getAttribute('cy'));
    } else {
        dragOffsetX = (e.clientX - svgRect.left) * scaleX - parseFloat(this.getAttribute('x'));
        dragOffsetY = (e.clientY - svgRect.top) * scaleY - parseFloat(this.getAttribute('y'));
    }
    
    this.style.cursor = 'grabbing';
    e.preventDefault();
}

function handleHotspotDrag(e) {
    if (!draggedHotspot) return;
    
    const svg = draggedHotspot.closest('svg');
    const svgRect = svg.getBoundingClientRect();
    
    const scaleX = 1000 / svgRect.width;
    const scaleY = 1000 / svgRect.height;
    
    const newX = (e.clientX - svgRect.left) * scaleX - dragOffsetX;
    const newY = (e.clientY - svgRect.top) * scaleY - dragOffsetY;
    
    if (draggedHotspot.tagName === 'circle') {
        draggedHotspot.setAttribute('cx', Math.round(newX));
        draggedHotspot.setAttribute('cy', Math.round(newY));
    } else {
        draggedHotspot.setAttribute('x', Math.round(newX));
        draggedHotspot.setAttribute('y', Math.round(newY));
    }
}

function handleHotspotDragEnd(e) {
    if (draggedHotspot) {
        draggedHotspot.style.cursor = 'pointer';
        draggedHotspot = null;
    }
}

function initializeImageHotspots() {
    // Make hotspots draggable for manual positioning
    makeHotspotsDraggable();
    
    // Scale up all hotspots to be easily hoverable
    const allHotspots = document.querySelectorAll('.image-hotspots circle.hotspot, .image-hotspots rect.hotspot');
    allHotspots.forEach(hotspot => {
        // Increase size for easier hover targeting
        if (hotspot.tagName === 'circle') {
            hotspot.setAttribute('r', '150'); // Increased from 100/80
        } else if (hotspot.tagName === 'rect') {
            // Make rectangles larger
            hotspot.setAttribute('width', '180');
            hotspot.setAttribute('height', '150');
        }
    });
    
    // Get all image wrappers
    const imageWrappers = document.querySelectorAll('.image-tooltip-wrapper');
    console.log('Found image wrappers:', imageWrappers.length);
    
    // Process each image separately
    imageWrappers.forEach((wrapper, index) => {
        const referenceImage = wrapper.querySelector('.reference-image');
        const svg = referenceImage.querySelector('svg.image-hotspots');
        const tooltip = referenceImage.querySelector('.zone-info-tooltip');
        
        if (!svg || !tooltip) return;
        
        const isHDR1 = index === 0;
        const label = isHDR1 ? 'HDR1' : 'HDR2';
        
        // Get all circles in this image
        const circleHotspots = svg.querySelectorAll('circle.hotspot');
        console.log(`Found ${circleHotspots.length} circle hotspots in ${label}`);
        
        circleHotspots.forEach(hotspot => {
            const zone = hotspot.getAttribute('data-zone');
            const wheel = hotspot.getAttribute('data-wheel');
            
            hotspot.addEventListener('mouseenter', function(e) {
                // Deactivate all other tooltips
                document.querySelectorAll('.zone-info-tooltip').forEach(t => t.classList.remove('active'));
                
                // Remove highlight from all other hotspots
                document.querySelectorAll('.image-hotspots .hotspot').forEach(h => h.classList.remove('active-hotspot'));
                
                // Highlight this hotspot
                this.classList.add('active-hotspot');
                
                if (zone && tooltip && hotspotInfo.zones[zone]) {
                    const zoneName = zone.toUpperCase();
                    const description = hotspotInfo.zones[zone];
                    tooltip.innerHTML = `<strong>${zoneName}</strong><br>${description}`;
                    tooltip.classList.add('active');
                    console.log(`${label} - Showing zone:`, zone);
                } else if (wheel && tooltip && hotspotInfo.wheels[wheel]) {
                    const wheelName = wheel.toUpperCase();
                    const description = hotspotInfo.wheels[wheel];
                    tooltip.innerHTML = `<strong>${wheelName}</strong><br>${description}`;
                    tooltip.classList.add('active');
                    console.log(`${label} - Showing wheel:`, wheel);
                }
            });
            
            hotspot.addEventListener('mouseleave', function(e) {
                if (tooltip) {
                    tooltip.classList.remove('active');
                }
                this.classList.remove('active-hotspot');
            });
        });
        
        // Get all rectangles in this image
        const rectHotspots = svg.querySelectorAll('rect.hotspot');
        console.log(`Found ${rectHotspots.length} rectangle hotspots in ${label}`);
        
        rectHotspots.forEach(hotspot => {
            const control = hotspot.getAttribute('data-control');
            
            hotspot.addEventListener('mouseenter', function(e) {
                // Deactivate all other tooltips
                document.querySelectorAll('.zone-info-tooltip').forEach(t => t.classList.remove('active'));
                
                // Remove highlight from all other hotspots
                document.querySelectorAll('.image-hotspots .hotspot').forEach(h => h.classList.remove('active-hotspot'));
                
                // Highlight this hotspot
                this.classList.add('active-hotspot');
                
                if (tooltip && hotspotInfo.controls[control]) {
                    const controlName = control.toUpperCase();
                    const description = hotspotInfo.controls[control];
                    tooltip.innerHTML = `<strong>${controlName}</strong><br>${description}`;
                    tooltip.classList.add('active');
                    console.log(`${label} - Showing control:`, control);
                }
            });
            
            hotspot.addEventListener('mouseleave', function(e) {
                if (tooltip) {
                    tooltip.classList.remove('active');
                }
                this.classList.remove('active-hotspot');
            });
        });
    });
    
    // Add export button listener
    const exportBtn = document.getElementById('exportHotspots');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportHotspotPositions);
    }
}

function exportHotspotPositions() {
    // Check which page we're on by looking for page-specific elements
    const isHDRPage = document.querySelector('img[alt*="HDR"]') !== null;
    
    console.clear();
    
    if (isHDRPage) {
        // HDR page export
        const hdr1Hotspots = document.querySelectorAll('.reference-image:first-child svg.image-hotspots circle.hotspot');
        const hdr2ZoneHotspots = document.querySelectorAll('.reference-image:last-child svg.image-hotspots circle.hotspot');
        const hdr2ControlHotspots = document.querySelectorAll('.reference-image:last-child svg.image-hotspots rect.hotspot');
        
        console.log('=== HDR1 ZONE HOTSPOTS (Circles) ===');
        hdr1Hotspots.forEach(hotspot => {
            const zone = hotspot.getAttribute('data-zone');
            const cx = hotspot.getAttribute('cx');
            const cy = hotspot.getAttribute('cy');
            const r = hotspot.getAttribute('r');
            console.log(`${zone.padEnd(12)}: cx="${cx}"  cy="${cy}"  r="${r}"`);
        });
        
        console.log('\n=== HDR2 ZONE HOTSPOTS (Circles) ===');
        hdr2ZoneHotspots.forEach(hotspot => {
            const zone = hotspot.getAttribute('data-zone');
            const cx = hotspot.getAttribute('cx');
            const cy = hotspot.getAttribute('cy');
            const r = hotspot.getAttribute('r');
            console.log(`${zone.padEnd(12)}: cx="${cx}"  cy="${cy}"  r="${r}"`);
        });
        
        console.log('\n=== HDR2 CONTROL HOTSPOTS (Rectangles) ===');
        hdr2ControlHotspots.forEach(hotspot => {
            const control = hotspot.getAttribute('data-control');
            const x = hotspot.getAttribute('x');
            const y = hotspot.getAttribute('y');
            const width = hotspot.getAttribute('width');
            const height = hotspot.getAttribute('height');
            console.log(`${control.padEnd(12)}: x="${x}"  y="${y}"  width="${width}"  height="${height}"`);
        });
    } else {
        // ColourWheels page export
        const wheelCircles = document.querySelectorAll('svg.image-hotspots circle.hotspot[data-wheel]');
        const controlRects = document.querySelectorAll('svg.image-hotspots rect.hotspot[data-control]');
        
        console.log('=== COLOUR WHEELS (Circles) ===');
        wheelCircles.forEach(hotspot => {
            const wheel = hotspot.getAttribute('data-wheel');
            const cx = hotspot.getAttribute('cx');
            const cy = hotspot.getAttribute('cy');
            const r = hotspot.getAttribute('r');
            console.log(`${wheel.padEnd(12)}: cx="${cx}"  cy="${cy}"  r="${r}"`);
        });
        
        console.log('\n=== CONTROL BOXES (Rectangles) ===');
        controlRects.forEach(hotspot => {
            const control = hotspot.getAttribute('data-control');
            const x = hotspot.getAttribute('x');
            const y = hotspot.getAttribute('y');
            const width = hotspot.getAttribute('width');
            const height = hotspot.getAttribute('height');
            console.log(`${control.padEnd(12)}: x="${x}"  y="${y}"  width="${width}"  height="${height}"`);
        });
    }
    
    alert('Hotspot positions exported to console! Open DevTools (F12) to see them.');
}

function initializeAnimations() {
    // GSAP animations disabled to prevent scroll conflicts
    // All animations removed - using CSS and vanilla JS instead
}

function initializeInteractivity() {
    // This function is deprecated - card click handlers now in initializeCardClickHandlers
    // which uses custom smoothScroll without GSAP conflicts
}
