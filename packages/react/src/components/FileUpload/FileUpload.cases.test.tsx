// FileUpload/FileUpload.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { fileUploadCases } from "@mild-ui/test-cases/file-upload";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(fileUploadCases, rendererFor(fileUploadCases));
