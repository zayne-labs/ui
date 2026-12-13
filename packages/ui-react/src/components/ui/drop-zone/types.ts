/* eslint-disable ts-eslint/consistent-type-definitions -- It's allowed */
import type {
	FileMeta,
	FileOrFileMeta,
	FileValidationErrorContextEach,
	FileValidationHooksAsync,
	FileValidationSettingsAsync,
} from "@zayne-labs/toolkit-core";
import type { InferProps } from "@zayne-labs/toolkit-react/utils";
import type { Awaitable } from "@zayne-labs/toolkit-type-helpers";
import type { useDropZoneStoreContext } from "./drop-zone-context";
import type { createDropZoneStore } from "./drop-zone-store";

type FileErrorContext = Omit<FileValidationErrorContextEach, "code"> & {
	code: "upload-error" | FileValidationErrorContextEach["code"];
};

export interface FileState {
	/**
	 *  Validation errors for the file
	 *
	 */
	error?: FileErrorContext;
	/**
	 *  File object or file metadata
	 */
	file: FileOrFileMeta;
	/**
	 *  Unique ID for the file
	 */
	id: string;
	/**
	 *  Preview URL for the file
	 *  - Will be null if `disallowPreviewForNonImageFiles` is set to `true` and the file is not an image
	 *  - Can also be null if `URL.createObjectURL` fails
	 */
	preview: string | undefined;
	/**
	 *  Progress of the file upload
	 */
	progress: number;
	/**
	 *  Status of the file upload
	 *  - `idle`: added without an `onUpload` handler, so it hasn't been sent anywhere
	 *  - `uploading`: added with an `onUpload` handler and not yet resolved
	 *  - `success`: uploaded, or passed in through `initialFiles`
	 *  - `error`: the upload failed
	 */
	status: "error" | "idle" | "success" | "uploading";
}

export type FileStateOrIDProp = {
	fileStateOrID: FileOrFileMeta | FileState | FileState["id"];
};

type RecordForDataAttr = Record<`data-${string}`, unknown>;

type SharedInputProps = {
	/**
	 * Set to `true` to disable the default styling
	 */
	unstyled?: boolean;
};

/* eslint-disable perfectionist/sort-intersection-types -- I need non-standard props to come up first */
export interface PartProps {
	container: {
		input: SharedInputProps & PartProps["container"]["output"];
		output: RecordForDataAttr & InferProps<HTMLElement>;
	};
	fileItem: {
		input: SharedInputProps & PartProps["fileItem"]["output"];
		output: RecordForDataAttr & InferProps<"li">;
	};
	fileItemClear: {
		input: PartProps["fileItemClear"]["output"];
		output: RecordForDataAttr & InferProps<"button">;
	};
	fileItemDelete: {
		input: Partial<FileStateOrIDProp> & PartProps["fileItemDelete"]["output"];
		output: RecordForDataAttr & InferProps<"button">;
	};
	fileItemMetadata: {
		input: SharedInputProps & PartProps["fileItemMetadata"]["output"];
		output: RecordForDataAttr & InferProps<"div">;
	};
	fileItemName: {
		input: PartProps["fileItemName"]["output"];
		output: RecordForDataAttr & InferProps<"p">;
	};
	fileItemPreview: {
		input: SharedInputProps & PartProps["fileItemPreview"]["output"];
		output: RecordForDataAttr & InferProps<"span">;
	};
	fileItemProgress: {
		input: SharedInputProps & {
			progress?: FileState["progress"];
			variant?: "circular" | "fill" | "linear";
		} & PartProps["fileItemProgress"]["output"];
		output: RecordForDataAttr & InferProps<"span">;
	};
	fileItemSize: {
		input: PartProps["fileItemSize"]["output"];
		output: RecordForDataAttr & InferProps<"p">;
	};
	fileList: {
		input: SharedInputProps & {
			orientation?: "horizontal" | "vertical";
		} & PartProps["fileList"]["output"];
		output: RecordForDataAttr & InferProps<"ul">;
	};
	input: {
		input: PartProps["input"]["output"];
		output: RecordForDataAttr & InferProps<"input">;
	};
	root: {
		input: SharedInputProps & PartProps["root"]["output"];
		output: RecordForDataAttr & InferProps<"div">;
	};
	trigger: {
		input: PartProps["trigger"]["output"];
		output: RecordForDataAttr & InferProps<"button">;
	};
}
/* eslint-enable perfectionist/sort-intersection-types -- I need non-standard props to come up first */

export type DropZonePropGetters = {
	[Key in keyof PartProps as `get${Capitalize<Key>}Props`]: (
		props: PartProps[Key]["input"]
	) => PartProps[Key]["output"];
};

export type PartInputProps = {
	[Key in keyof PartProps]: PartProps[Key]["input"];
};

export type DropZoneState = {
	/**
	 *  List of validation errors
	 */
	errors: FileErrorContext[];
	/**
	 *  List of files with their preview URLs and unique IDs
	 */
	fileStateArray: FileState[];
	/**
	 *  Whether or not a file is currently being dragged over the drop zone
	 */
	isDraggingOver: boolean;
	/**
	 *  Whether or not any of the files are invalid
	 */
	isInvalid: boolean;
};

export type DropZoneActions = {
	actions: {
		addFiles: (files: FileList | FileOrFileMeta[] | null) => Awaitable<void>;
		clearErrors: () => void;
		clearFiles: () => void;
		clearObjectURLs: () => void;
		handleChange: (event: React.ChangeEvent<HTMLInputElement>) => Awaitable<void>;
		handleDragEnter: (event: React.DragEvent<HTMLElement>) => void;
		handleDragLeave: (event: React.DragEvent<HTMLElement>) => void;
		handleDragOver: (event: React.DragEvent<HTMLElement>) => void;
		handleDrop: (event: React.DragEvent<HTMLElement>) => Awaitable<void>;
		handleFileUpload: (ctx: { newFileStateArray: DropZoneState["fileStateArray"] }) => Awaitable<void>;
		handleKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
		handlePaste: (event: React.ClipboardEvent<HTMLElement>) => Awaitable<void>;
		openFilePicker: () => void;
		removeFile: (ctx: FileStateOrIDProp) => void;
		setInputRef: (element: HTMLInputElement | null) => void;
		updateFileState: (
			ctx: FileStateOrIDProp & Partial<Omit<FileState, "file" | "id" | "preview">>
		) => void;
	};
};

export type DropZoneStore = DropZoneActions & DropZoneState;

export interface UseDropZoneResult extends Pick<
	Required<UseDropZoneProps>,
	"disabled" | "disableInternalStateSubscription"
> {
	inputRef: React.RefObject<HTMLInputElement | null>;
	propGetters: DropZonePropGetters;
	storeApi: ReturnType<typeof createDropZoneStore>;
	useDropZoneStore: typeof useDropZoneStoreContext;
}

export interface UseDropZoneProps extends FileValidationSettingsAsync, Pick<SharedInputProps, "unstyled"> {
	/**
	 * Whether or not the drop zone is disabled
	 */
	disabled?: boolean;

	/**
	 * Whether clicking the drop zone area will open the default file picker or not
	 *
	 * @default false
	 */
	disableFilePickerOpenOnAreaClick?: boolean;

	/**
	 *  Whether to disable the internal state subscription such as drag over state etc for setting things like data attributes
	 *  - This is useful if you want to subscribe to the state yourself
	 *  @default false
	 */
	disableInternalStateSubscription?: boolean;

	/**
	 * Whether to disallow preview generation for non-image files
	 * @default true
	 */
	disablePreviewGenForNonImageFiles?: boolean;

	/**
	 * Initial files to populate the drop zone
	 */
	initialFiles?: FileMeta | FileMeta[] | null;

	/**
	 * Whether to allow multiple files to be uploaded
	 */
	multiple?: boolean;

	/**
	 * Callback function to be called when internal files state changes
	 */
	onFilesChange?: (context: Pick<DropZoneState, "fileStateArray">) => void;

	/**
	 * Callback function to be called when new files are uploaded
	 */
	onUpload?: (
		context: Pick<DropZoneState, "fileStateArray"> & {
			onError: (ctx: FileStateOrIDProp & { error: unknown }) => void;
			onProgress: (ctx: FileStateOrIDProp & { progress: number }) => void;
			onSuccess: (ctx: FileStateOrIDProp) => void;
		}
	) => Awaitable<void>;

	/**
	 * Callback function to be called on each file validation error as they occur
	 */
	onValidationError?: FileValidationHooksAsync["onErrorEach"];

	/**
	 * Callback function to be called once after all files have been successfully validated
	 */
	onValidationSuccess?: FileValidationHooksAsync["onSuccessBatch"];

	/**
	 * Custom validation function.
	 *
	 * If the function returns `false`, the file will be rejected
	 *
	 */
	validator?: FileValidationSettingsAsync["validator"];
}
