<script lang="ts">
  import Desktop from './views/Desktop.svelte';
  import PrintView from './views/PrintView.svelte';
  import 'katex/dist/katex.min.css';

  let hash = $state(location.hash);
  addEventListener('hashchange', () => (hash = location.hash));
  // El panel (con las gráficas) se carga aparte para que el escritorio vaya más rápido
  const loadDashboard = () => import('./views/Dashboard.svelte');
</script>

{#if hash.startsWith('#/panel')}
  {#await loadDashboard() then m}
    <m.default />
  {/await}
{:else}
  <Desktop />
{/if}

<PrintView />
