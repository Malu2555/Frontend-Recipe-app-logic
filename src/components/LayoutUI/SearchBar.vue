<script setup>
import {ref,watch} from "vue";

const emit = defineEmits(["search"]);
const searchQuery = ref("");
let debounceTimeout = null;
// Watch the searchQuery for changes and emit the search event with debounce
// This is also the Debounce logic: it waits for the user to stop typing for 300ms
//  before emitting the search event, preventing excessive API calls while the user is still typing.
watch(searchQuery,(newQuery)=>{
    if(debounceTimeout){
        clearTimeout(debounceTimeout);// Clear the previous timeout every time a key is pressed
    }
    // Start a new timeout to emit the search event after 300ms of inactivity
    debounceTimeout = setTimeout(()=>{
        emit("search",newQuery);
    },300);//300ms debounce delay
})
</script>

<template>
 <div class="searchbar-container">
     <input
        type="text"
        v-model="searchQuery"
        placeholder="Search recipes..."
        class="search-input"
    />
    <span class="search-icon">🔍</span>
 </div>
</template>

<style scoped>
.searchbar-container {
    display: flex;
    position: relative;
    align-items: center;
    width: 100%;
    max-width: 400px;
}

.search-input {
    padding: 8px 16px;
    border: 1px solid #ccc;
    border-radius: 20px;
    outline: none;
    transition: all 0.3s ease;

}
.search-input:focus {
    border-color: #007BFF;
    box-shadow: 0 0 5px rgba(0, 123, 255, 0.5);
}
.search-icon {
    position: absolute;
    right: 12px;
    font-size: 16px;
    color: #888;
    transform: translate(-50%);
}
</style>
    