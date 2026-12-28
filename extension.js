/* extension.js
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 *
 * SPDX-License-Identifier: GPL-2.0-or-later
 */
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import St from 'gi://St';
import Clutter from 'gi://Clutter';

export default class VolumePercentage extends Extension {

    enable() {
        this._labels = new Map();
        this._quickSettings = Main.panel.statusArea.quickSettings;
        this._menuSignalId = this._quickSettings.menu.connect(
            'open-state-changed',
            (_menu, isOpen) => {
                if (isOpen)
                    this._addLabels();
            });
        this._addLabels();
    }

    _addLabels() {
        const {_volumeOutput, _volumeInput} = this._quickSettings;
        for (const indicator of [_volumeOutput, _volumeInput]) {
            const slider = indicator?.quickSettingsItems[0]?.slider;
            if (!slider || this._labels.has(slider))
                continue;

            const bin = slider.get_parent();
            const label = new St.Label({
                style_class: 'volume-percentage-label',
                y_align: Clutter.ActorAlign.CENTER,
            });
            bin.get_parent().insert_child_above(label, bin);
            this._labels.set(slider, label);

            const update = () => {
                label.text = `${Math.round(slider.value * 100)}%`;
            };
            slider.connectObject('notify::value', update, label);
            update();
        }
    }

    disable() {
        this._quickSettings.menu.disconnect(this._menuSignalId);
        for (const label of this._labels.values())
            label.destroy();
        this._labels.clear();
        this._menuSignalId = null;
        this._quickSettings = null;
    }
}
