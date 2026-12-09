<script lang="ts">
	import { mount, onMount, unmount } from 'svelte';
	import { goto } from '$app/navigation';
	import type { Issue } from '$lib/models/issue.model';
	import Marker from '$lib/components/issue/Marker.svelte';
	import { DOMINICAN_REPUBLIC_COORDINATES } from '$lib/constants/system.constant';
	import { mapService } from '$lib/services/map.service';

	type Bounds = google.maps.LatLngBoundsLiteral;
	let {
		lat,
		lng,
		zoom,
		bounds,
		issues
	}: {
		lat: string;
		lng: string;
		zoom: string;
		bounds: Bounds | null;
		issues: Issue[];
	} = $props();
	let mapElement: HTMLDivElement;
	let map = $state.raw<google.maps.Map>();
	let markerLibrary = $state.raw<google.maps.MarkerLibrary>();
	let lastViewport = '';
	let requestedArea = '';
	let restoringBounds = false;
	let mapError = $state(false);

	function areaKey(bounds: Bounds) {
		return [bounds.north, bounds.south, bounds.east, bounds.west]
			.map((n) => n.toFixed(6))
			.join(',');
	}

	onMount(() => {
		let disposed = false;
		let listener: google.maps.MapsEventListener | undefined;
		
		async function initMap() {
			const instance = await mapService.createMap(mapElement, {
				mapId: 'issues-map',
				center: {
					lat: lat !== '' ? Number(lat) : DOMINICAN_REPUBLIC_COORDINATES.lat,
					lng: lng !== '' ? Number(lng) : DOMINICAN_REPUBLIC_COORDINATES.lng
				},
				zoom: zoom !== '' ? Number(zoom) : 8,
				streetViewControl: false
			});
			
			if (disposed) return;
			
			map = instance;
			
			listener = instance.addListener('idle', () => {
				const viewport = instance.getBounds()?.toJSON();
				
				if (!viewport) return;
				
				const key = areaKey(viewport);
				
				if (restoringBounds) {
					restoringBounds = false;
					lastViewport = key;
					return;
				}

				if (key === lastViewport) return;
				
				lastViewport = key;
				requestedArea = key;
				
				const url = new URL(window.location.href);
				
				for (const [name, value] of Object.entries(viewport)) {
					url.searchParams.set(name, String(value));
				}
				
				url.searchParams.set('page', '1');
				
				void goto(url, { noScroll: true, replaceState: !bounds });
			});
			const library = (await mapService.loadLibrary('marker')) as google.maps.MarkerLibrary;
			if (!disposed) markerLibrary = library;
		}

		void initMap().catch(() => {
			if (!disposed) mapError = true;
		});

		return () => {
			disposed = true;
			listener?.remove();
		};
	});

	$effect(() => {
		if (!map || !bounds || areaKey(bounds) === requestedArea) return;

		requestedArea = areaKey(bounds);
		restoringBounds = true;
		map.fitBounds(bounds, 0);
	});

	$effect(() => {
		if (!map || !markerLibrary) return;
		const { AdvancedMarkerElement } = markerLibrary;
		const markers = issues.map((issue) => {
			const container = document.createElement('div');
			const component = mount(Marker, { target: container, props: { issue } });
			const marker = new AdvancedMarkerElement({
				map,
				position: { lat: issue.latitude, lng: issue.longitude },
				content: container
			});
			
			return { marker, component };
		});
		return () => {
			for (const { marker, component } of markers) {
				marker.map = null;
				void unmount(component);
			}
		};
	});
</script>

{#if mapError}
	<p role="alert">No se pudo cargar el mapa. Recarga la página para volver a intentarlo.</p>
{/if}
<div bind:this={mapElement} class="h-140 w-full rounded-xl lg:h-full"></div>
