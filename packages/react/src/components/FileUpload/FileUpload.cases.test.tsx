import * as React from "react";
import { fileUploadCases } from "@mild-ui/test-cases/file-upload";
import { runComponentCases } from "../../test-utils/run-cases";
import { FileUpload, type FileUploadProps } from "./FileUpload";

runComponentCases(fileUploadCases, (c) => (
  <FileUpload {...(c.props as Partial<FileUploadProps>)} />
));
