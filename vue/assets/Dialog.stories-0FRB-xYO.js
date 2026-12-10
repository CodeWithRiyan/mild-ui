import{r as t}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as u}from"./Label-CVINcnZ7.js";import{_ as f}from"./Input-CJptmVjD.js";import{_ as p}from"./Button-BW5VhfxQ.js";import{_ as d,a,b as i}from"./DialogCloseButton-BlJ6JAWX.js";import{_ as r,a as s}from"./DialogFooter-BLxZdvtw.js";import{_ as c,a as B}from"./DialogDescription-m4T-4coF.js";import{_ as g,a as D}from"./DialogContent-BD2ACGSN.js";import{_ as A}from"./Tooltip-CI2Y7X9c.js";import"./cn-CTdd_bgG.js";import"./input-BiOxQ7f2.js";import"./CloseButton-DkmpjC8n.js";import"./icons-Bvh_VKfW.js";import"./IconButton-CUW6O0qX.js";import"./Portal-MYT4I7J-.js";import"./useId-CGJzWRH8.js";import"./overlay-stack-BgpenEjb.js";import"./useMachine-DPqRpNaS.js";import"./positioner-DvqcNMp1.js";import"./only-child-mMKlfJUD.js";const M={title:"Overlay/Dialog",component:D,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"Modal dialog (`v-model:open`). While open it renders in a teleport under an overlay, traps focus, locks the page scroll, closes on Escape (and on the overlay) and returns focus to the trigger. For destructive confirmations use `AlertDialog` (Overlay/AlertDialog). Dialogs, alert dialogs and tooltips share one overlay stack: Escape and overlay clicks go to the topmost one only (see the Nested story). Behaviour from `@mild-ui/primitives/dialog`, per the [WAI-ARIA APG dialog (modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) pattern; keyboard and focus tests: `packages/vue/src/components/Dialog/Dialog.test.ts`."}}},argTypes:{size:{control:"select",options:["xs","sm","md","lg","xl","full"]},closeOnOverlayClick:{control:"boolean"},closeOnEscape:{control:"boolean"},blurOverlay:{control:"boolean"}},args:{size:"md"}},e={render:n=>({components:{Dialog:D,DialogContent:g,DialogHeader:i,DialogTitle:s,DialogDescription:c,DialogBody:a,DialogFooter:r,DialogCloseButton:d,Button:p,Input:f,Label:u},setup(){const l=t(!1);return{args:n,open:l}},template:`
      <Button @click="open = true">Edit profile</Button>
      <Dialog v-model:open="open" v-bind="args">
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <DialogBody>
            <DialogDescription>Make changes to your profile here.</DialogDescription>
            <div class="flex flex-col gap-1 mt-3">
              <Label for="name">Name</Label>
              <Input id="name" model-value="Ada Lovelace" />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" @click="open = false">Cancel</Button>
            <Button @click="open = false">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    `})},o={render:()=>({components:{AlertDialog:B,AlertDialogBody:a,AlertDialogContent:g,AlertDialogDescription:c,AlertDialogFooter:r,AlertDialogHeader:i,AlertDialogTitle:s,Button:p,Dialog:D,DialogBody:a,DialogCloseButton:d,DialogContent:g,DialogDescription:c,DialogFooter:r,DialogHeader:i,DialogTitle:s,Tooltip:A},setup(){const n=t(!1),l=t(!1),m=t(null);return{open:n,confirm:l,cancel:m}},template:`
      <Button @click="open = true">Open settings</Button>
      <Dialog v-model:open="open" size="sm">
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <DialogBody>
            <DialogDescription>
              Open the confirmation, then press Escape repeatedly. Each press closes the topmost overlay only: the tooltip on Cancel, the alert dialog, the tooltip on Delete account (focus is back on it), then this dialog.
            </DialogDescription>
          </DialogBody>
          <DialogFooter>
            <Tooltip label="Asks before deleting">
              <Button variant="destructive" @click="confirm = true">Delete account</Button>
            </Tooltip>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog v-model:open="confirm" :least-destructive="() => cancel?.$el">
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete the account?</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogBody>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Tooltip label="Keep the account">
              <Button ref="cancel" variant="outline" @click="confirm = false">Cancel</Button>
            </Tooltip>
            <Button variant="destructive" @click="confirm = false">Delete</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    `})};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Dialog,
      DialogContent,
      DialogHeader,
      DialogTitle,
      DialogDescription,
      DialogBody,
      DialogFooter,
      DialogCloseButton,
      Button,
      Input,
      Label
    },
    setup() {
      const open = ref(false);
      return {
        args,
        open
      };
    },
    template: \`
      <Button @click="open = true">Edit profile</Button>
      <Dialog v-model:open="open" v-bind="args">
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <DialogBody>
            <DialogDescription>Make changes to your profile here.</DialogDescription>
            <div class="flex flex-col gap-1 mt-3">
              <Label for="name">Name</Label>
              <Input id="name" model-value="Ada Lovelace" />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" @click="open = false">Cancel</Button>
            <Button @click="open = false">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    \`
  })
}`,...e.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      AlertDialog,
      AlertDialogBody,
      AlertDialogContent,
      AlertDialogDescription,
      AlertDialogFooter,
      AlertDialogHeader,
      AlertDialogTitle,
      Button,
      Dialog,
      DialogBody,
      DialogCloseButton,
      DialogContent,
      DialogDescription,
      DialogFooter,
      DialogHeader,
      DialogTitle,
      Tooltip
    },
    setup() {
      const open = ref(false);
      const confirm = ref(false);
      const cancel = ref<{
        $el: HTMLElement;
      } | null>(null);
      return {
        open,
        confirm,
        cancel
      };
    },
    template: \`
      <Button @click="open = true">Open settings</Button>
      <Dialog v-model:open="open" size="sm">
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <DialogBody>
            <DialogDescription>
              Open the confirmation, then press Escape repeatedly. Each press closes the topmost overlay only: the tooltip on Cancel, the alert dialog, the tooltip on Delete account (focus is back on it), then this dialog.
            </DialogDescription>
          </DialogBody>
          <DialogFooter>
            <Tooltip label="Asks before deleting">
              <Button variant="destructive" @click="confirm = true">Delete account</Button>
            </Tooltip>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog v-model:open="confirm" :least-destructive="() => cancel?.$el">
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete the account?</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogBody>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Tooltip label="Keep the account">
              <Button ref="cancel" variant="outline" @click="confirm = false">Cancel</Button>
            </Tooltip>
            <Button variant="destructive" @click="confirm = false">Delete</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    \`
  })
}`,...o.parameters?.docs?.source},description:{story:"A dialog that opens an alert dialog, with tooltips in both: three overlays on one stack.",...o.parameters?.docs?.description}}};const W=["Default","Nested"];export{e as Default,o as Nested,W as __namedExportsOrder,M as default};
