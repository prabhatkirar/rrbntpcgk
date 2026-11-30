export interface RawMockSpec {
  topicId: string;
  question: string;
  options: [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  sisterFactHint: string;
  memoryHook: string;
  storyBreakdown: string;
  whyNotOthers: [string, string, string, string];
  connectedRule: string;
}
