<script module lang="ts">
	let iconCatalog: Promise<[string, string][]> | undefined;

	function getIconCatalog() {
		return (iconCatalog ??= import('lucide-static')
			.then((icons) =>
				Object.entries(icons).filter(
					(entry): entry is [string, string] => typeof entry[1] === 'string'
				)
			)
			.catch((error) => {
				iconCatalog = undefined;
				throw error;
			}));
	}
</script>

<script lang="ts">
	import type { AlertProps } from '$lib/types/ui.type';
	import type { OperationTypes } from '$lib/types/system.type';
	import { Button, Input, Label, Modal, Popover, Spinner, Tooltip } from 'flowbite-svelte';
	import Alert from '$lib/components/ui/Alert.svelte';
	const iconInputId = $props.id();

	let {
		isModalOpen,
		isLoading,
		type,
		initialName = '',
		initialIcon = '',
		onOperation,
		onClose
	}: {
		isModalOpen: boolean;
		isLoading: boolean;
		type: OperationTypes;
		initialName?: string;
		initialIcon?: string;
		onOperation(name: string, icon: string): void | Promise<void>;
		onClose(): void;
	} = $props();
	let iconToSave = $state('');
	let catalog = $state.raw<Promise<[string, string][]>>();

	function loadIcons() {
		catalog ??= getIconCatalog();
	}
	const alertProps: AlertProps = {
		title: 'Sin resultados',
		content: 'No encontramos ningún ícono que coincida con tu búsqueda.',
		subcontent: 'Intenta con otro término o revisa la lista completa de iconos.',
		classes: ['bg-gray-50 dark:bg-gray-700']
	};
</script>

<Modal bind:open={isModalOpen} outsideclose={false} onclose={() => onClose()} size="xs">
	<div class="flex flex-col space-y-6">
		<h3 class="mb-4 text-xl font-medium text-gray-900 dark:text-white">
			{#if type === 'CREATE'}
				Agrega una categoria
			{:else}
				Editar esta categoria
			{/if}
		</h3>
		<Label class="space-y-2">
			<span>Nombre</span>
			<Input
				type="text"
				name="name"
				placeholder="Punto de basura, lampara caida, señalización faltante, etc"
				autocomplete="off"
				required
				bind:value={initialName}
			/>
		</Label>
		<Label class="space-y-2">
			<span>Icono</span>
			<Input
				type="text"
				name="icon"
				id={iconInputId}
				onfocus={loadIcons}
				onclick={loadIcons}
				placeholder="Buscar icono"
				autocomplete="off"
				required
				clearable
				bind:value={initialIcon}
			/>
		</Label>
		<Popover
			class="w-110 text-sm font-light "
			triggeredBy={`#${iconInputId}`}
			trigger="click"
			placement="bottom"
		>
			{#if catalog}
				{#await catalog}
					<span role="status">Cargando iconos…</span>
				{:then lucideIcons}
					{@const term = initialIcon.toLowerCase().trim()}
					{@const icons = lucideIcons
						.filter(([name]) => name.toLowerCase().includes(term))
						.slice(0, 32)}
					{#if icons.length}
						<div class="grid grid-cols-8 gap-2">
							{#each icons as [icon, svg] (icon)}
								<button
									class="flex cursor-pointer justify-center rounded-lg bg-gray-50 p-3 hover:bg-gray-100 dark:bg-gray-700"
									type="button"
									onclick={() => {
										initialIcon = icon;
										iconToSave = svg;
									}}
								>
									<Tooltip>{icon}</Tooltip>
									<div class="h-6 w-6">
										{@html svg}
									</div>
								</button>
							{/each}
						</div>
					{:else}
						<Alert {alertProps} />
					{/if}
				{:catch}
					<button type="button" onclick={() => (catalog = getIconCatalog())}>
						No se pudieron cargar los iconos. Reintentar
					</button>
				{/await}
			{/if}
		</Popover>
		<div class="flex shrink-0 items-center justify-end space-x-3 rtl:space-x-reverse">
			<Button color="alternative" onclick={() => (isModalOpen = false)}>Cerrar</Button>
			<Button color="emerald" onclick={() => onOperation(initialName, iconToSave)}>
				{#if isLoading}
					<Spinner class="me-3" size="4" />
					Cargando...
				{:else if type === 'CREATE'}
					Guardar
				{:else}
					Actualizar
				{/if}
			</Button>
		</div>
	</div>
</Modal>
