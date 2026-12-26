import { IsIn, IsOptional } from 'class-validator';
import {
  ANSWER_LANGUAGES,
  SUGGESTION_TASKS,
  type AnswerLanguage,
  type SuggestionTask,
} from '../../../domain/suggestion';

export class GenerateSuggestionDto {
  /** Which of the four assistance tasks to run for this ticket. */
  @IsIn(SUGGESTION_TASKS)
  task!: SuggestionTask;

  /** The language of whoever will read the answer. */
  @IsOptional()
  @IsIn(ANSWER_LANGUAGES)
  language?: AnswerLanguage;
}
