<script lang="ts">
	import { WagesPage } from '$features/wages';

	let { data } = $props();
</script>

<WagesPage wages={data.wages} loadError={data.loadError} />
