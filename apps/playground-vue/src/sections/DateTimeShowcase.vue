<!-- apps/playground-vue/src/sections/DateTimeShowcase.vue -->
<!-- Dates and times: a calendar, a date field, a range, a time and a date-time in a time zone.
     Fixed values, so the server and the browser render the same thing in any time zone. -->
<script setup lang="ts">
import { ref } from "vue";
import {
  Calendar,
  Container,
  DatePicker,
  DateRangePicker,
  DateTimePicker,
  Flex,
  Heading,
  Label,
  Stack,
  Text,
  TimePicker,
  type DateRange,
} from "@mild-ui/vue";

const due = ref<string | null>("2025-01-15");
const stay = ref<DateRange>({ start: "2025-03-03", end: "2025-03-08" });
const meeting = ref<Date | null>(new Date("2025-01-15T02:30:00Z"));
</script>

<template>
  <Container
    as="section"
    size="md"
    padding="0"
    aria-labelledby="dates-heading"
    class="playground__card"
  >
    <Stack gap="4">
      <Heading id="dates-heading" :level="2" size="lg">Dates and times</Heading>
      <Flex gap="6" wrap align="flex-start">
        <Calendar v-model="due" locale="en-US" />
        <Stack gap="3">
          <Label for="due-date">Due date</Label>
          <DatePicker id="due-date" v-model="due" locale="en-US" />
          <DateRangePicker v-model="stay" aria-label="Stay" locale="en-US" />
          <TimePicker label="Alarm" default-value="07:30" :minute-step="5" />
        </Stack>
      </Flex>
      <DateTimePicker v-model="meeting" label="Meeting" time-zone="Asia/Jakarta" locale="en-US" />
      <Text as="p" font-size="sm" color="muted">
        Meeting: {{ meeting ? meeting.toISOString() : "not set" }}
      </Text>
    </Stack>
  </Container>
</template>
