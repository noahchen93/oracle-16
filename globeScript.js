// Globe visualization using Three.js

let globe, scene, camera, renderer, controls;
let raycaster = new THREE.Raycaster();
let mouse = new THREE.Vector2();
let hotspots = [];
let tooltipElement;

// 添加fallback显示函数
function showGlobeFallback() {
    document.getElementById('loadingIndicator').style.display = 'none';
    document.getElementById('globeFallback').classList.remove('hidden');
    
    // Dispatch an event so the app knows to continue without the globe
    window.dispatchEvent(new CustomEvent('globeFailed'));
}

function initGlobe() {
    try {
        // Create scene
        scene = new THREE.Scene();
        
        // Create camera
        camera = new THREE.PerspectiveCamera(45, document.getElementById('globeContainer').offsetWidth / document.getElementById('globeContainer').offsetHeight, 0.1, 1000);
        camera.position.z = 3;
        
        // Create renderer
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(document.getElementById('globeContainer').offsetWidth, document.getElementById('globeContainer').offsetHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        document.getElementById('globeContainer').appendChild(renderer.domElement);
        
        // Add ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);
        
        // Add directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(1, 1, 1);
        scene.add(directionalLight);
        
        // Create globe with texture
        const globeGeometry = new THREE.SphereGeometry(1, 64, 64);
        
        // Load texture
        const textureLoader = new THREE.TextureLoader();
        const globeTexture = textureLoader.load('https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg', 
            // Success callback
            () => {
                document.getElementById('loadingIndicator').style.display = 'none';
                
                // Dispatch an event to signal that the globe is loaded
                window.dispatchEvent(new Event('globeLoaded'));
            },
            // Progress callback
            undefined,
            // Error callback
            (err) => {
                console.error('Failed to load globe texture:', err);
                showGlobeFallback();
            }
        );
        
        const globeMaterial = new THREE.MeshPhongMaterial({
            map: globeTexture,
            bumpScale: 0.05,
            specular: new THREE.Color(0x333333),
            shininess: 5
        });
        
        globe = new THREE.Mesh(globeGeometry, globeMaterial);
        scene.add(globe);
        
        // Add atmosphere glow
        const atmosphereGeometry = new THREE.SphereGeometry(1.01, 64, 64);
        const atmosphereMaterial = new THREE.MeshPhongMaterial({
            color: 0x93c5fd,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide
        });
        const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
        scene.add(atmosphere);
        
        // Add controls
        controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.1;
        controls.rotateSpeed = 0.5;
        controls.minDistance = 1.5;
        controls.maxDistance = 5;
        controls.enablePan = false;
        
        // Create tooltip element
        tooltipElement = document.createElement('div');
        tooltipElement.className = 'globe-tooltip';
        tooltipElement.style.display = 'none';
        document.getElementById('globeContainer').appendChild(tooltipElement);
        
        // Add event listeners
        window.addEventListener('resize', onWindowResize);
        document.getElementById('globeContainer').addEventListener('mousemove', onMouseMove);
        document.getElementById('globeContainer').addEventListener('click', onMouseClick);
        
        // Initial rotation
        globe.rotation.y = Math.PI;
        
        // Start animation loop
        animate();
    } catch (error) {
        console.error('Failed to initialize globe:', error);
        showGlobeFallback();
    }
}

function addHotspotsToGlobe() {
    // Define hotspot positions (lat, lon) for each category
    const hotspotData = [
        { lat: 37.7749, lon: -122.4194, category: 'technology', name: 'Technology Hub' },
        { lat: 39.9042, lon: 116.4074, category: 'technology', name: 'Tech Innovation' },
        { lat: 51.5074, lon: -0.1278, category: 'history', name: 'Historical Center' },
        { lat: 35.6762, lon: 139.6503, category: 'technology', name: 'Tech Research' },
        { lat: -33.8688, lon: 151.2093, category: 'nature', name: 'Natural Wonders' },
        { lat: 48.8566, lon: 2.3522, category: 'arts', name: 'Art & Culture' },
        { lat: 55.7558, lon: 37.6173, category: 'history', name: 'Historical Archives' },
        { lat: -22.9068, lon: -43.1729, category: 'nature', name: 'Biodiversity Hub' },
        { lat: 28.6139, lon: 77.2090, category: 'history', name: 'Ancient Civilizations' },
        { lat: 40.7128, lon: -74.0060, category: 'arts', name: 'Arts District' },
        { lat: -1.2921, lon: 36.8219, category: 'nature', name: 'Wildlife Studies' },
        { lat: 19.4326, lon: -99.1332, category: 'history', name: 'Archaeological Site' },
        { lat: 52.5200, lon: 13.4050, category: 'science', name: 'Science Academy' },
        { lat: 25.2048, lon: 55.2708, category: 'technology', name: 'Future Tech' },
        { lat: -34.6037, lon: -58.3816, category: 'arts', name: 'Creative Workshop' },
        { lat: 34.0522, lon: -118.2437, category: 'arts', name: 'Entertainment Center' },
        { lat: 41.9028, lon: 12.4964, category: 'history', name: 'Classical History' },
        { lat: 31.2304, lon: 121.4737, category: 'science', name: 'Research Institute' },
        { lat: 1.3521, lon: 103.8198, category: 'science', name: 'Science Hub' },
        { lat: 30.0444, lon: 31.2357, category: 'history', name: 'Ancient Knowledge' }
    ];

    // Create hotspots
    hotspotData.forEach(spot => {
        const position = latLonToVector3(spot.lat, spot.lon, 1.02);
        
        // Create hotspot marker
        const markerGeometry = new THREE.SphereGeometry(0.015, 16, 16);
        const markerMaterial = new THREE.MeshBasicMaterial({ 
            color: getCategoryColor(spot.category)
        });
        const marker = new THREE.Mesh(markerGeometry, markerMaterial);
        marker.position.copy(position);
        marker.userData = {
            category: spot.category,
            name: spot.name
        };
        scene.add(marker);
        hotspots.push(marker);
        
        // Add pulse effect using DOM elements
        const pulseContainer = document.getElementById('globeContainer');
        const pulse = document.createElement('div');
        pulse.className = 'pulse-dot';
        pulse.style.backgroundColor = getCategoryColorRGBA(spot.category);
        pulseContainer.appendChild(pulse);
        
        // Update pulse position on animate
        marker.userData.pulse = pulse;
    });
}

function latLonToVector3(lat, lon, radius) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    
    const x = -radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.sin(theta);
    
    return new THREE.Vector3(x, y, z);
}

function getCategoryColor(category) {
    const colors = {
        'technology': 0x3b82f6, // blue
        'science': 0x10b981,    // emerald
        'history': 0xf59e0b,    // amber
        'arts': 0xec4899,       // pink
        'nature': 0x84cc16,      // lime
        'philosophy': 0xa855f7,  // purple
        'economics': 0xeab308,   // yellow
        'culinary': 0xdc2626    // red
    };
    
    return colors[category] || 0xcccccc;
}

function getCategoryColorRGBA(category) {
    const colors = {
        'technology': 'rgba(59, 130, 246, 0.8)',
        'science': 'rgba(16, 185, 129, 0.8)',
        'history': 'rgba(245, 158, 11, 0.8)',
        'arts': 'rgba(236, 72, 153, 0.8)',
        'nature': 'rgba(132, 204, 22, 0.8)',
        'philosophy': 'rgba(168, 85, 247, 0.8)',
        'economics': 'rgba(234, 179, 8, 0.8)',
        'culinary': 'rgba(220, 38, 38, 0.8)'
    };
    
    return colors[category] || 'rgba(204, 204, 204, 0.8)';
}

function onWindowResize() {
    const container = document.getElementById('globeContainer');
    camera.aspect = container.offsetWidth / container.offsetHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.offsetWidth, container.offsetHeight);
}

function onMouseMove(event) {
    // Update mouse position for raycasting
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    // Check for hotspot intersections
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(hotspots);
    
    if (intersects.length > 0) {
        const hotspot = intersects[0].object;
        
        // Show tooltip
        tooltipElement.textContent = hotspot.userData.name;
        tooltipElement.style.display = 'block';
        tooltipElement.style.left = `${event.clientX}px`;
        tooltipElement.style.top = `${event.clientY - 20}px`;
        
        document.body.style.cursor = 'pointer';
    } else {
        // Hide tooltip
        tooltipElement.style.display = 'none';
        document.body.style.cursor = 'default';
    }
}

function onMouseClick(event) {
    // Update mouse position for raycasting
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    // Check for hotspot intersections
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(hotspots);
    
    if (intersects.length > 0) {
        const hotspot = intersects[0].object;
        
        // Trigger content display for this category
        const category = hotspot.userData.category;
        const categoryButton = document.querySelector(`[data-region="${category}"]`);
        if (categoryButton) {
            categoryButton.click();
        }
        
        // Animate camera to focus on the hotspot
        animateCameraToPosition(hotspot.position);
    } else {
        // Check for globe intersection
        const globeIntersects = raycaster.intersectObject(globe);
        if (globeIntersects.length > 0) {
            // Get random topic
            document.getElementById('randomKnowledge').click();
        }
    }
}

function animateCameraToPosition(targetPosition) {
    // Create target position slightly away from the globe surface
    const direction = targetPosition.clone().normalize();
    const targetCameraPosition = direction.multiplyScalar(3);
    
    // Animate camera movement
    const startPosition = camera.position.clone();
    const duration = 1000; // ms
    const startTime = Date.now();
    
    function updateCamera() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Ease function (ease-out cubic)
        const t = 1 - Math.pow(1 - progress, 3);
        
        // Interpolate position
        camera.position.lerpVectors(startPosition, targetCameraPosition, t);
        
        // Look at the target
        camera.lookAt(scene.position);
        
        // Continue animation until complete
        if (progress < 1) {
            requestAnimationFrame(updateCamera);
        }
    }
    
    updateCamera();
}

function updatePulseDots() {
    // Update the position of pulse dots based on the 3D markers
    hotspots.forEach(hotspot => {
        if (hotspot.userData.pulse) {
            const vector = hotspot.position.clone();
            vector.project(camera);
            
            const x = (vector.x * 0.5 + 0.5) * renderer.domElement.width;
            const y = (-(vector.y * 0.5) + 0.5) * renderer.domElement.height;
            
            // Check if the point is in front of the camera (z between -1 and 1)
            if (vector.z > -1 && vector.z < 1) {
                hotspot.userData.pulse.style.display = 'block';
                hotspot.userData.pulse.style.left = `${x}px`;
                hotspot.userData.pulse.style.top = `${y}px`;
            } else {
                hotspot.userData.pulse.style.display = 'none';
            }
        }
    });
}

function animate() {
    requestAnimationFrame(animate);
    
    // Auto-rotate globe slowly
    globe.rotation.y += 0.001;
    
    // Update controls
    controls.update();
    
    // Update pulse dots positions
    if (hotspots.length > 0) {
        updatePulseDots();
    }
    
    // Render scene
    renderer.render(scene, camera);
}

// 修改初始化逻辑，添加超时处理
document.addEventListener('DOMContentLoaded', function() {
    // Try to initialize the globe
    try {
        initGlobe();
        
        // Set a timeout to show fallback if globe doesn't load in 10 seconds
        setTimeout(() => {
            if (document.getElementById('loadingIndicator').style.display !== 'none') {
                showGlobeFallback();
            }
        }, 10000);
    } catch (e) {
        console.error('Error initializing globe:', e);
        showGlobeFallback();
    }
});
