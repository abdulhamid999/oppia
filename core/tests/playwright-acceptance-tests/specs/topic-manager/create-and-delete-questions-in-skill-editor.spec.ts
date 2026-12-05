// Copyright 2026 The Oppia Authors. All Rights Reserved.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS-IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

/**
 * @fileoverview Acceptance Test for the journey of a topic manager. The
 * journey includes opening the question editor for a selected skill, editing
 * a question, associating skills with the question, creating questions for
 * a skill using the skill editor page, deleting the question, and previewing
 * a question.
 */

import {test} from '@playwright/test';
import testConstants from '../../utilities/common/test-constants';
import {UserFactory} from '../../utilities/common/user-factory';
import {CurriculumAdmin} from '../../utilities/user/curriculum-admin';
import {ExplorationEditor} from '../../utilities/user/exploration-editor';
import {TopicManager} from '../../utilities/user/topic-manager';

const ROLES = testConstants.Roles;
const questionText = 'Add 1+2';

test.describe.configure({mode: 'serial'});

test.describe('Topic Manager', function () {
  let topicManager: TopicManager & CurriculumAdmin & ExplorationEditor;
  let curriculumAdmin: CurriculumAdmin;

  test.beforeAll(async function ({browser}) {
    test.setTimeout(6000000);
    curriculumAdmin = await UserFactory.createNewUser(
      'curriculumAdm',
      'curriculum_admin@example.com',
      browser,
      [ROLES.CURRICULUM_ADMIN]
    );

    await curriculumAdmin.navigateToTopicsAndSkillsDashboardPageAsTopicManager();
    await curriculumAdmin.createTopic(
      'Arithmetic Operations',
      'arithmetic-ops',
      true
    );
    await curriculumAdmin.createSkillForTopic(
      'Addition 101',
      'Arithmetic Operations',
      false
    );
    await curriculumAdmin.createSkillForTopic(
      'Subtraction 101',
      'Arithmetic Operations',
      false
    );

    topicManager = await UserFactory.createNewUser(
      'topicManager',
      'topic_manager@example.com',
      browser,
      [ROLES.TOPIC_MANAGER],
      'Arithmetic Operations'
    );
    await UserFactory.closeSuperAdminBrowser();
  });

  test('should be able to open question editor, edit a question, manage linking skills with the question, create and delete questions, and preview a question', async function () {
    await topicManager.navigateToTopicsAndSkillsDashboardPageAsTopicManager();

    await topicManager.openSkillEditor('Addition 101');
    await topicManager.navigateToSkillQuestionEditorTab();

    await topicManager.createQuestionsForSkill('Addition 101', 1);
    await topicManager.expectToastMessage('Question created successfully.');

    await topicManager.navigateToQuestionPreviewTab();
    await topicManager.previewQuestion(questionText);
    await topicManager.expectPreviewQuestionText(questionText);
    await topicManager.expectPreviewInteractionType('Numeric Input');

    await topicManager.navigateToSkillQuestionEditorTab();

    await topicManager.openQuestionEditor(questionText);

    await topicManager.linkAnotherSkillToQuestion('Subtraction 101');
    await topicManager.expectSaveQuestionButtonDisabled();

    await topicManager.updateCardContent('Add 4+5');
    await topicManager.saveQuestionAndExpectCommitModal(
      'Updated question content.'
    );

    await topicManager.expectQuestionToBeVisible('Add 4+5');

    await topicManager.deleteQuestion('Add 4+5');
    await topicManager.expectToastMessage('Question Removed');
    await topicManager.expectQuestionToNotBeVisible('Add 4+5');
  });

  test.afterAll(async function () {
    await UserFactory.closeAllBrowsers();
  });
});
