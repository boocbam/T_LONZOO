/*global QUnit*/

sap.ui.define([
	"sample/cons/codex/ol/controller/t_view.controller"
], function (Controller) {
	"use strict";

	QUnit.module("t_view Controller");

	QUnit.test("I should test the t_view controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
