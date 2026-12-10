import{r as t}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as a}from"./Button-BW5VhfxQ.js";import{_ as i,a as s}from"./DialogFooter-BLxZdvtw.js";import{_ as c,a as o}from"./DialogDescription-m4T-4coF.js";import{_ as p}from"./DialogContent-BD2ACGSN.js";import"./cn-CTdd_bgG.js";import"./Portal-MYT4I7J-.js";import"./useId-CGJzWRH8.js";import"./overlay-stack-BgpenEjb.js";import"./useMachine-DPqRpNaS.js";const T={title:"Overlay/AlertDialog",component:o,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A `Dialog` with `role="alertdialog"` for confirmations that interrupt the user (`v-model:open`). The overlay does not close it and focus starts on the least destructive action (`leastDestructive`); Escape still cancels. Behaviour from `@mild-ui/primitives/dialog`, per the [WAI-ARIA APG alert dialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/) pattern; keyboard and focus tests: `packages/vue/src/components/AlertDialog/AlertDialog.test.ts`.'}}},argTypes:{size:{control:"select",options:["xs","sm","md","lg","xl","full"]},closeOnEscape:{control:"boolean"},blurOverlay:{control:"boolean"}},args:{size:"sm"}},e={render:l=>({components:{AlertDialog:o,AlertDialogContent:p,AlertDialogTitle:s,AlertDialogDescription:c,AlertDialogFooter:i,Button:a},setup(){const n=t(!1),r=t(null);return{args:l,open:n,cancel:r}},template:`
      <Button variant="destructive" @click="open = true">Delete project</Button>
      <AlertDialog v-bind="args" v-model:open="open" :least-destructive="() => cancel?.$el">
        <AlertDialogContent>
          <AlertDialogTitle>Delete project?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone. All data will be removed.</AlertDialogDescription>
          <AlertDialogFooter>
            <Button ref="cancel" variant="outline" @click="open = false">Cancel</Button>
            <Button variant="destructive" @click="open = false">Delete</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    `})};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      AlertDialog,
      AlertDialogContent,
      AlertDialogTitle,
      AlertDialogDescription,
      AlertDialogFooter,
      Button
    },
    setup() {
      const open = ref(false);
      const cancel = ref<{
        $el: HTMLElement;
      } | null>(null);
      return {
        args,
        open,
        cancel
      };
    },
    template: \`
      <Button variant="destructive" @click="open = true">Delete project</Button>
      <AlertDialog v-bind="args" v-model:open="open" :least-destructive="() => cancel?.$el">
        <AlertDialogContent>
          <AlertDialogTitle>Delete project?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone. All data will be removed.</AlertDialogDescription>
          <AlertDialogFooter>
            <Button ref="cancel" variant="outline" @click="open = false">Cancel</Button>
            <Button variant="destructive" @click="open = false">Delete</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    \`
  })
}`,...e.parameters?.docs?.source}}};const b=["Default"];export{e as Default,b as __namedExportsOrder,T as default};
