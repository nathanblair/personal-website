<script lang="ts">
  let { content, title }: { content: string; title: string } = $props()
</script>

<svelte:head>
  <title>{title}</title>
</svelte:head>

<article>
  <h1>{title}</h1>
  <p>{content}</p>
</article>
