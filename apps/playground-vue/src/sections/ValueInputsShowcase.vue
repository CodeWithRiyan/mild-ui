<!-- apps/playground-vue/src/sections/ValueInputsShowcase.vue -->
<!-- The value inputs: sliders, a rating, a number field and a one-time code. -->
<script setup lang="ts">
import { ref } from "vue";
import {
  Container,
  Flex,
  Heading,
  NumberInput,
  PinInput,
  RangeSlider,
  Rating,
  Slider,
  Stack,
} from "@mild-ui/vue";

const volume = ref(40);
const code = ref("");
</script>

<template>
  <Container
    as="section"
    size="md"
    padding="0"
    aria-labelledby="values-heading"
    class="playground__card"
  >
    <Stack gap="4">
      <Heading id="values-heading" :level="2" size="lg">Value inputs</Heading>
      <Slider v-model="volume" aria-label="Volume" show-value />
      <RangeSlider aria-label="Price range" :default-value="[20, 80]" />
      <Flex gap="4" wrap align="center">
        <Rating :default-value="4" label="Your rating" />
        <NumberInput aria-label="Amount" locale="id-ID" :default-value="1500" />
      </Flex>
      <PinInput v-model="code" :length="6" label="Verification code" />
    </Stack>
  </Container>
</template>
