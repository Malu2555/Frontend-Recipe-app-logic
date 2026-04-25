<!--This component is responsible for displaying the layout(frame) of a recipe's details page
It uses Slots to let the "page"i.e RecipeDetailView insert whatever content
it needs within this layout-->

<template>
  <div class="detail-container">
    <header class="detail-header">
      <slot name="header"></slot
      ><!--page content for header goes here-->
    </header>

    <div class="detail-grid">
      <main class="detail-main">
        <slot name="content"></slot
        ><!--page content for main content goes here-->
      </main>
      <aside class="detail-sidebar">
        <slot name="sidebar"></slot
        ><!--page content for sidebar goes here-->
      </aside>
    </div>
  </div>
</template>

<style scoped>
.detail-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}
.detail-grid {
  display: grid;
  /*2 columns: main content takes 2 parts, sidebar takes 1 part*/
  grid-template-columns: 2fr 1fr;
  gap: 40px;
  margin-top: 30px;
}

/*Mobile  Responsive:Stack them on top of each other*/
@media (max-width: 768px) {
  .detail-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
}
</style>
