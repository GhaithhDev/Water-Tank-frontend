/**
 * A labelled text input for forms (sign in, tank name, dimensions…), with an
 * optional hint under it and an error message that replaces the hint. Text
 * starts at the start edge, so on the right in Arabic.
 */
import type { ComponentRef, Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import {
  BORDER_WIDTH_HAIRLINE,
  colors,
  fontFamilies,
  MAX_FONT_SCALE,
  radii,
  spacing,
  textStyles,
} from '@/theme';

import { AppText } from './app-text';

/** What a form holds to move focus into the field. */
export type TextFieldHandle = ComponentRef<typeof TextInput>;

type PassThroughProps = Pick<
  TextInputProps,
  | 'value'
  | 'onChangeText'
  | 'placeholder'
  | 'secureTextEntry'
  | 'keyboardType'
  | 'autoComplete'
  | 'textContentType'
  | 'autoCapitalize'
  | 'autoCorrect'
  | 'returnKeyType'
  | 'onSubmitEditing'
  | 'submitBehavior'
  | 'maxLength'
  | 'editable'
  | 'autoFocus'
>;

interface TextFieldProps extends PassThroughProps {
  label: string;
  /** Lets a form move focus to this field ("Next" on the keyboard). */
  ref?: Ref<TextFieldHandle>;
  /** Help shown under the field while there is no error. */
  hint?: string;
  /** Shown under the field in red; also read out by screen readers. */
  error?: string | null;
}

/** Minimum field height in dp, matching the primary button's touch height. */
const MIN_FIELD_HEIGHT = 52;

export function TextField({
  label,
  hint,
  error = null,
  editable = true,
  ref,
  ...inputProps
}: TextFieldProps) {
  const hasError = error !== null && error !== '';
  return (
    <View style={styles.container}>
      <AppText variant="label" tone="secondary">
        {label}
      </AppText>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        accessibilityHint={hasError ? error : hint}
        accessibilityState={{ disabled: !editable }}
        editable={editable}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.accent}
        style={[styles.input, hasError && styles.inputWithError]}
        {...inputProps}
      />
      {hasError ? (
        <AppText variant="caption" accessibilityRole="alert" style={styles.error}>
          {error}
        </AppText>
      ) : null}
      {!hasError && hint !== undefined ? (
        <AppText variant="caption" tone="muted">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  input: {
    minHeight: MIN_FIELD_HEIGHT,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    borderWidth: BORDER_WIDTH_HAIRLINE,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    fontFamily: fontFamilies.regular,
    fontSize: textStyles.body.fontSize,
    // Start edge in both directions; see AppText for why 'left' means start.
    textAlign: 'left',
  },
  inputWithError: { borderColor: colors.statusLow },
  error: { color: colors.statusLow },
});
